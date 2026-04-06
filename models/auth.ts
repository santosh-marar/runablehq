// @ts-nocheck
import mongoose, { type Document, type Model, Schema } from "mongoose";

export enum ROLES {
  USER = "user",
  ADMIN = "admin",
  AGENT = "agent",
}

export interface IUser extends Document {
  _id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string;
  createdAt: Date;
  updatedAt: Date;
  role?: string;
  ban?: boolean;
  banReason?: string;
  banExpires: Date;
}

export interface ISession extends Document {
  _id: string;
  userId: mongoose.Types.ObjectId;
  expiresAt: Date;
  token: string;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
  updatedAt: Date;
  impersonatedBy?: string;
}

export interface IAccount extends Document {
  _id: string;
  userId: mongoose.Types.ObjectId;
  accountId: string;
  providerId: string;
  accessToken?: string;
  refreshToken?: string;
  accessTokenExpiresAt?: Date;
  refreshTokenExpiresAt?: Date;
  scope?: string;
  idToken?: string;
  password?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IVerification extends Document {
  _id: string;
  identifier: string;
  value: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    emailVerified: { type: Boolean, default: false },
    image: { type: String, trim: true },
    role: { type: String, enum: Object.values(ROLES), default: ROLES.USER },
    ban: { type: Boolean, default: false },
    banReason: { type: String, trim: true },
    banExpires: {
      type: Date,
      default: () => new Date(Date.now() + 1000 * 60 * 60 * 24 * 7),
    },
  },
  {
    timestamps: true,
    collection: "user",
  }
);

// Session Schema
const sessionSchema = new Schema<ISession>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    token: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    ipAddress: { type: String, trim: true },
    userAgent: { type: String, trim: true },
  },
  {
    timestamps: true,
    collection: "session",
  }
);

// Account Schema
const accountSchema = new Schema<IAccount>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    accountId: { type: String, required: true },
    providerId: { type: String, required: true },
    accessToken: { type: String, trim: true },
    refreshToken: { type: String, trim: true },
    accessTokenExpiresAt: { type: Date },
    refreshTokenExpiresAt: { type: Date },
    scope: { type: String, trim: true },
    idToken: { type: String, trim: true },
    password: { type: String, trim: true },
  },
  {
    timestamps: true,
    collection: "account",
  }
);

// Verification Schema
const verificationSchema = new Schema<IVerification>(
  {
    identifier: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
    expiresAt: { type: Date, required: true },
  },
  {
    timestamps: true,
    collection: "verification",
  }
);

// Models - CRITICAL FIX: Force collection names to match your DB
const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", userSchema, "user");

export const Session: Model<ISession> =
  mongoose.models.Session ||
  mongoose.model<ISession>("Session", sessionSchema, "session");

export const Account: Model<IAccount> =
  mongoose.models.Account ||
  mongoose.model<IAccount>("Account", accountSchema, "account");

export const Verification: Model<IVerification> =
  mongoose.models.Verification ||
  mongoose.model<IVerification>(
    "Verification",
    verificationSchema,
    "verification"
  );

// Cleanup function to remove expired sessions and verifications
export const cleanupExpiredRecords = async (): Promise<void> => {
  try {
    const now = new Date();
    const _expiredSessions = await Session.deleteMany({
      expiresAt: { $lt: now },
    });
    const _expiredVerifications = await Verification.deleteMany({
      expiresAt: { $lt: now },
    });
  } catch (_error) {}
};

// Export User as default and named export
export { User };
export default User;

// Alternative: Export all models as before
export const Models = {
  Session,
  Account,
  Verification,
  cleanupExpiredRecords,
};
