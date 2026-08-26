import mongoose, { Schema, type Model, type Types } from "mongoose";
import { connectDB } from "./db";

export type EquipmentTierValue = "none" | "home";

export interface ProfileDoc {
  _id: Types.ObjectId;
  deviceId: string;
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
  deviceId: string;
  kg: number;
  loggedAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ProgramCycleDoc {
  _id: Types.ObjectId;
  deviceId: string;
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
}

export type DayStatus = "completed" | "partial";

export interface DayLogDoc {
  _id: Types.ObjectId;
  deviceId: string;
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
    deviceId: { type: String, required: true, unique: true, index: true },
    heightCm: { type: Number, required: true, min: 100, max: 250 },
    equipmentTier: { type: String, enum: ["none", "home"], required: true, default: "home" },
    programSlug: { type: String, required: true },
    activeCycleId: { type: String, required: true },
    enrolledAt: { type: Date, required: true },
  },
  { timestamps: true },
);

const WeightEntrySchema = new Schema<WeightEntryDoc>(
  {
    deviceId: { type: String, required: true, index: true },
    kg: { type: Number, required: true, min: 25, max: 400 },
    loggedAt: { type: Date, required: true },
  },
  { timestamps: true },
);

const ProgramCycleSchema = new Schema<ProgramCycleDoc>(
  {
    deviceId: { type: String, required: true, index: true },
    cycleId: { type: String, required: true, unique: true, index: true },
    programSlug: { type: String, required: true },
    equipmentTier: { type: String, enum: ["none", "home"], required: true, default: "home" },
    planVersion: { type: Number, required: true, default: 1 },
    blockIndex: { type: Number, required: true, min: 1, default: 1 },
    startedAt: { type: Date, required: true },
    completedAt: Date,
  },
  { timestamps: true },
);

const SetResultSchema = new Schema<SetResult>(
  {
    slug: String,
    setsDone: Number,
    setsPlanned: Number,
  },
  { _id: false },
);

const DayLogSchema = new Schema<DayLogDoc>(
  {
    deviceId: { type: String, required: true, index: true },
    cycleId: { type: String, required: true, index: true },
    programSlug: { type: String, required: true },
    dayIndex: { type: Number, required: true, min: 0, max: 27 },
    status: { type: String, enum: ["completed", "partial"] },
    results: { type: [SetResultSchema], default: [] },
    completedAt: { type: Date, required: true },
  },
  { timestamps: true },
);

DayLogSchema.index({ deviceId: 1, cycleId: 1, dayIndex: 1 }, { unique: true });

export const Profile: Model<ProfileDoc> =
  (mongoose.models["Profile"] as Model<ProfileDoc> | undefined) ??
  mongoose.model<ProfileDoc>("Profile", ProfileSchema);

export const WeightEntry: Model<WeightEntryDoc> =
  (mongoose.models["WeightEntry"] as Model<WeightEntryDoc> | undefined) ??
  mongoose.model<WeightEntryDoc>("WeightEntry", WeightEntrySchema);

export const ProgramCycle: Model<ProgramCycleDoc> =
  (mongoose.models["ProgramCycle"] as Model<ProgramCycleDoc> | undefined) ??
  mongoose.model<ProgramCycleDoc>("ProgramCycle", ProgramCycleSchema);

export const DayLog: Model<DayLogDoc> =
  (mongoose.models["DayLog"] as Model<DayLogDoc> | undefined) ??
  mongoose.model<DayLogDoc>("DayLog", DayLogSchema);

export async function modelsReady() {
  await connectDB();
}
