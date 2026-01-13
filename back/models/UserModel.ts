import mongoose, { Schema, model } from "mongoose";

export type UserRole = "admin" | "user";

export interface IUser {
    firstName: string;
    lastName: string;
    middleName?: string;
    birthdate: string;
    email: string;
    password: string;
    token: string;
    role: UserRole;
    isActive: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}

const UserSchema = new Schema<IUser>({
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    middleName: { type: String, required: false },
    birthdate: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["admin", "user"], required: true },
    token: { type: String },
    isActive: { type: Boolean, required: true, default: false },
}, { timestamps: true });

const User = model<IUser>("user", UserSchema);

export default User;
