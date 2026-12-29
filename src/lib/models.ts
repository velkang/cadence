import mongoose, { Schema, type Connection, type Model, type Types } from "mongoose";
import { connectDB } from "./db";
import { EQUIPMENT_TIERS, type EquipmentTier } from "./equipment";
import { MAX_LOG_REPS, MAX_LOG_WEIGHT_KG, type SetLog } from "./set-logs";

export type EquipmentTierValue = EquipmentTier;

export interface ProfileDoc {
  _id: Types.ObjectId;
  userId: string;
  heightCm: number;
  equipmentTier: EquipmentTierValue;
  programSlug: string;
  activeCycleId: string;
  enrolledAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface WeightEntryDoc {
  _id: Types.ObjectId;
  userId: string;
  kg: number;
  loggedAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ProgramCycleDoc {
  _id: Types.ObjectId;
  userId: string;
  cycleId: string;
  programSlug: string;
  equipmentTier: EquipmentTierValue;
  planVersion: number;
  blockIndex: number;
  startedAt: Date;
  completedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface SetResult {
  slug: string;
  setsDone: number;
  setsPlanned: number;
  sets?: SetLog[];
}

export type DayStatus = "completed" | "partial";

export interface DayLogDoc {
  _id: Types.ObjectId;
  userId: string;
  cycleId: string;
  programSlug: string;
  dayIndex: number;
  status?: DayStatus;
  results: SetResult[];
  completedAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const ProfileSchema = new Schema<ProfileDoc>(
  {
    userId: { type: String, required: true, unique: true, index: true },
    heightCm: { type: Number, required: true, min: 100, max: 250 },
    equipmentTier: { type: String, enum: EQUIPMENT_TIERS, required: true, default: "home" },
    programSlug: { type: String, required: true },
    activeCycleId: { type: String, required: true },
    enrolledAt: { type: Date, required: true },
  },
  { timestamps: true },
);

const WeightEntrySchema = new Schema<WeightEntryDoc>(
  {
    userId: { type: String, required: true, index: true },
    kg: { type: Number, required: true, min: 25, max: 400 },
    loggedAt: { type: Date, required: true },
  },
  { timestamps: true },
);

const ProgramCycleSchema = new Schema<ProgramCycleDoc>(
  {
    userId: { type: String, required: true, index: true },
    cycleId: { type: String, required: true, unique: true, index: true },
    programSlug: { type: String, required: true },
    equipmentTier: { type: String, enum: EQUIPMENT_TIERS, required: true, default: "home" },
    planVersion: { type: Number, required: true, default: 1 },
    blockIndex: { type: Number, required: true, min: 1, default: 1 },
    startedAt: { type: Date, required: true },
    completedAt: Date,
  },
  { timestamps: true },
);

const SetLogSchema = new Schema<SetLog>(
  {
    setNumber: { type: Number, required: true, min: 1 },
    reps: { type: Number, min: 1, max: MAX_LOG_REPS },
    weightKg: { type: Number, min: 0, max: MAX_LOG_WEIGHT_KG },
  },
  { _id: false },
);

const SetResultSchema = new Schema<SetResult>(
  {
    slug: String,
    setsDone: Number,
    setsPlanned: Number,
    sets: { type: [SetLogSchema], default: [] },
  },
  { _id: false },
);

const DayLogSchema = new Schema<DayLogDoc>(
  {
    userId: { type: String, required: true, index: true },
    cycleId: { type: String, required: true, index: true },
    programSlug: { type: String, required: true },
    dayIndex: { type: Number, required: true, min: 0, max: 27 },
    status: { type: String, enum: ["completed", "partial"] },
    results: { type: [SetResultSchema], default: [] },
    completedAt: { type: Date, required: true },
  },
  { timestamps: true },
);

DayLogSchema.index({ userId: 1, cycleId: 1, dayIndex: 1 }, { unique: true });

function modelOn<T>(conn: Connection, name: string, schema: Schema<T>): Model<T> {
  return (conn.models[name] as Model<T> | undefined) ?? conn.model<T>(name, schema);
}

function modelsOn(conn: Connection) {
  return {
    Profile: modelOn(conn, "Profile", ProfileSchema),
    WeightEntry: modelOn(conn, "WeightEntry", WeightEntrySchema),
    ProgramCycle: modelOn(conn, "ProgramCycle", ProgramCycleSchema),
    DayLog: modelOn(conn, "DayLog", DayLogSchema),
  };
}

/** Models on the current connection. App code must use these, not the shared ones below. */
export async function getModels() {
  return modelsOn(await connectDB());
}

/** Models on the shared connection, which doesn't work on Cloudflare. For tests and scripts. */
export const { Profile, WeightEntry, ProgramCycle, DayLog } = modelsOn(mongoose.connection);
