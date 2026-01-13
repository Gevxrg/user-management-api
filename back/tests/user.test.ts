import request from "supertest";
import { JWT_SECRET, app } from "..";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/UserModel";
import { connect, closeDatabase, clearDatabase } from "./setup";

beforeAll(async () => {
    await connect();
});

afterAll(async () => {
    await closeDatabase();
});

afterEach(async () => {
    await clearDatabase();
});

describe("User endpoints", () => {
    it("should register a user", async () => {
        const res = await request(app).post("/api/user/").send({
            firstName: "John",
            lastName: "Doe",
            email: "john@example.com",
            password: "123456",
            birthdate: "1990-01-01",
            role: "user",
        });

        expect(res.statusCode).toBe(200);
        expect(res.text).toBe("Account created");
    });

    it("should login a user and return JWT", async () => {
        const hashedPassword = await bcrypt.hash("123456", 10);
        await User.create({
            firstName: "John",
            lastName: "Doe",
            email: "john@example.com",
            password: hashedPassword,
            birthdate: "1990-01-01",
            role: "user",
            isActive: false,
        });

        const res = await request(app).post("/api/user/login").send({
            email: "john@example.com",
            password: "123456",
        });

        expect(res.statusCode).toBe(200);
        expect(typeof res.text).toBe("string"); // JWT token
    });

    it("should forbid access to get users if not admin", async () => {
        const hashedPassword = await bcrypt.hash("123456", 10);
        const user = await User.create({
            firstName: "John",
            lastName: "Doe",
            email: "john@example.com",
            password: hashedPassword,
            birthdate: "1990-01-01",
            role: "user",
            isActive: false,
        });

        const token = jwt.sign({ userId: user._id.toString() }, JWT_SECRET);

        const res = await request(app).get("/api/user/").set("token", token);

        expect(res.statusCode).toBe(403);
        expect(res.text).toBe("Forbidden");
    });

    it("should allow admin to get all users", async () => {
        const hashedPassword = await bcrypt.hash("123456", 10);
        const admin = await User.create({
            firstName: "Admin",
            lastName: "User",
            email: "admin@example.com",
            password: hashedPassword,
            birthdate: "1980-01-01",
            role: "admin",
            isActive: false,
        });

        await User.create({
            firstName: "John",
            lastName: "Doe",
            email: "john@example.com",
            password: hashedPassword,
            birthdate: "1990-01-01",
            role: "user",
            isActive: false,
        });

        const token = jwt.sign({ userId: admin._id.toString() }, JWT_SECRET);

        const res = await request(app).get("/api/user/").set("token", token);

        expect(res.statusCode).toBe(200);
        expect(res.body.length).toBe(2);
    });

    it("should return 403 if user tries to get another user's data", async () => {
        const hashedPassword = await bcrypt.hash("123456", 10);
        const user1 = await User.create({
            firstName: "User1",
            lastName: "Test",
            email: "user1@example.com",
            password: hashedPassword,
            birthdate: "1990-01-01",
            role: "user",
            isActive: false,
        });

        const user2 = await User.create({
            firstName: "User2",
            lastName: "Test",
            email: "user2@example.com",
            password: hashedPassword,
            birthdate: "1990-01-01",
            role: "user",
            isActive: false,
        });

        const token = jwt.sign({ userId: user1._id.toString() }, JWT_SECRET);

        const res = await request(app).get(`/api/user/${user2._id}`).set("token", token);

        expect(res.statusCode).toBe(403);
        expect(res.text).toBe("Forbidden");
    });

    it("should allow user to get their own data", async () => {
        const hashedPassword = await bcrypt.hash("123456", 10);
        const user = await User.create({
            firstName: "John",
            lastName: "Doe",
            email: "john@example.com",
            password: hashedPassword,
            birthdate: "1990-01-01",
            role: "user",
            isActive: false,
        });

        const token = jwt.sign({ userId: user._id.toString() }, JWT_SECRET);

        const res = await request(app).get(`/api/user/${user._id}`).set("token", token);

        expect(res.statusCode).toBe(200);
        expect(res.body.email).toBe("john@example.com");
    });

    it("should allow admin to get any user by ID", async () => {
        const hashedPassword = await bcrypt.hash("123456", 10);
        const admin = await User.create({
            firstName: "Admin",
            lastName: "User",
            email: "admin@example.com",
            password: hashedPassword,
            birthdate: "1980-01-01",
            role: "admin",
            isActive: false,
        });

        const user = await User.create({
            firstName: "John",
            lastName: "Doe",
            email: "john@example.com",
            password: hashedPassword,
            birthdate: "1990-01-01",
            role: "user",
            isActive: false,
        });

        const token = jwt.sign({ userId: admin._id.toString() }, JWT_SECRET);

        const res = await request(app).get(`/api/user/${user._id}`).set("token", token);

        expect(res.statusCode).toBe(200);
        expect(res.body.email).toBe("john@example.com");
    });
});
