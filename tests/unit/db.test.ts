import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const CLOUDFLARE_CONTEXT = Symbol.for("__cloudflare-context__");
const cloudflare = globalThis as unknown as Record<symbol, unknown>;

const afterResponse: (() => unknown)[] = [];
vi.mock("next/server", () => ({ after: (task: () => unknown) => afterResponse.push(task) }));

function enterRequest() {
  const request = { ctx: { waitUntil: vi.fn() }, env: {}, cf: {} };
  cloudflare[CLOUDFLARE_CONTEXT] = request;
  return request;
}

async function setup() {
  const { default: mongoose } = await import("mongoose");
  const opened: { destroy: ReturnType<typeof vi.spyOn> }[] = [];
  const realCreate = mongoose.createConnection.bind(mongoose);
  const createConnection = vi.spyOn(mongoose, "createConnection").mockImplementation((() => {
    const conn = realCreate();
    vi.spyOn(conn, "asPromise").mockResolvedValue(conn);
    opened.push({ destroy: vi.spyOn(conn, "destroy") });
    return conn;
  }) as never);
  const connect = vi.spyOn(mongoose, "connect").mockResolvedValue(mongoose);
  return { mongoose, opened, createConnection, connect, ...(await import("@/lib/db")), ...(await import("@/lib/models")) };
}

describe("connectDB", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("MONGODB_URI", "mongodb://db.invalid/test");
    delete (globalThis as { __cadenceMongo?: unknown }).__cadenceMongo;
    afterResponse.length = 0;
  });

  afterEach(() => {
    delete cloudflare[CLOUDFLARE_CONTEXT];
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("shares one connection outside Cloudflare", async () => {
    const { connectDB, connect, createConnection } = await setup();
    const [first, second] = [await connectDB(), await connectDB()];
    expect(second).toBe(first);
    expect(connect).toHaveBeenCalledTimes(1);
    expect(createConnection).not.toHaveBeenCalled();
  });

  it("never shares a connection between Cloudflare requests", async () => {
    const { connectDB, connect } = await setup();
    enterRequest();
    const first = await connectDB();
    enterRequest();
    const second = await connectDB();
    expect(second).not.toBe(first);
    expect(connect).not.toHaveBeenCalled();
  });

  it("reuses the connection within one Cloudflare request, even in parallel", async () => {
    const { connectDB, createConnection } = await setup();
    enterRequest();
    const connections = await Promise.all([connectDB(), connectDB(), connectDB()]);
    expect(new Set(connections).size).toBe(1);
    expect(createConnection).toHaveBeenCalledTimes(1);
  });

  it("closes a request's connection once the response is sent", async () => {
    const { connectDB, opened } = await setup();
    enterRequest();
    await connectDB();
    expect(opened[0].destroy).not.toHaveBeenCalled();
    expect(afterResponse).toHaveLength(1);
    await afterResponse[0]();
    expect(opened[0].destroy).toHaveBeenCalledTimes(1);
  });

  it("leaves nothing behind in memory after a request", async () => {
    const { connectDB, getModels, mongoose } = await setup();
    const before = mongoose.connections.length;
    for (let i = 0; i < 5; i++) {
      enterRequest();
      await connectDB();
      await getModels();
    }
    await Promise.all(afterResponse.map((task) => task()));
    expect(mongoose.connections.length).toBe(before);
  });

  it("tries again after a failed connection", async () => {
    const { connectDB, createConnection } = await setup();
    createConnection.mockImplementationOnce((() => ({
      asPromise: () => Promise.reject(new Error("unreachable")),
      destroy: () => Promise.resolve(),
    })) as never);
    enterRequest();
    await expect(connectDB()).rejects.toThrow("unreachable");
    await expect(connectDB()).resolves.toBeDefined();
  });

  it("binds models to the request's own connection", async () => {
    const { connectDB, getModels } = await setup();
    enterRequest();
    const first = { conn: await connectDB(), models: await getModels() };
    enterRequest();
    const second = { conn: await connectDB(), models: await getModels() };
    for (const name of ["Profile", "WeightEntry", "ProgramCycle", "DayLog"] as const) {
      expect(first.models[name].db).toBe(first.conn);
      expect(second.models[name].db).toBe(second.conn);
    }
  });
});

describe("health check", () => {
  afterEach(() => vi.doUnmock("@/lib/db"));

  const check = async (command: () => Promise<unknown>) => {
    vi.resetModules();
    vi.doMock("@/lib/db", () => ({ connectDB: async () => ({ db: { command } }) }));
    return (await import("@/app/api/health/route")).GET();
  };

  it("queries the database instead of trusting an open connection", async () => {
    const ping = vi.fn().mockResolvedValue({ ok: 1 });
    expect((await check(ping)).status).toBe(200);
    expect(ping).toHaveBeenCalledWith({ ping: 1 });
  });

  it("reports a failed query", async () => {
    const res = await check(() => Promise.reject(new Error("mongodb://user:secret@host failed")));
    expect(res.status).toBe(503);
    expect(await res.text()).toBe('{"ok":false}');
  });
});
