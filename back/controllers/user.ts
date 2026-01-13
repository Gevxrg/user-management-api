import { Request, Response } from "express";
import User, { UserRole } from "../models/UserModel";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "..";

export const registerUser = async (req: Request, res: Response): Promise<any> => {
    const { firstName, lastName, email, password, middleName, birthdate, role } = req.body;

    if (!firstName || !lastName || !email || !password || !birthdate || !role) {
        return res.status(400).send("Missing required fields");
    }

    if (role !== "admin" && role !== "user") {
        return res.status(400).send("Invalid role");
    }

    if (typeof firstName !== "string" || typeof lastName !== "string" || typeof email !== "string" || typeof password !== "string" || typeof birthdate !== "string" || typeof role !== "string") {
        return res.status(400).send("Invalid data types for fields");
    }

    const checkUserWithEmail = await User.findOne({ email });
    if (checkUserWithEmail) {
        return res.status(409).send("User with this email already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    new User({
        firstName,
        lastName,
        middleName,
        birthdate,
        email: email.toLowerCase(),
        password: hashedPassword,
        role: role as UserRole,
    }).save();

    res.status(200).send("Account created");
};

export const loginUser = async (req: Request, res: Response): Promise<any> => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).send("Missing required fields");
    }

    if (typeof email !== "string" || typeof password !== "string") {
        return res.status(400).send("Invalid data types for fields");
    }

    const user = await User.findOne({ email });

    if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).send("Invalid email or password");
    }

    if (user.isActive) {
        return res.status(401).send("User is blocked");
    }

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: "24h" });

    await User.findByIdAndUpdate(user._id, { token });

    res.status(200).send(token);
};

export const getUserById = async (req: Request, res: Response): Promise<any> => {
    const { id } = req.params;
    const { userId } = res.locals
    
    const user = await User.findById(userId);

    if (!user) {
        return res.status(401).send("User not found");
    }

    if (user.isActive) {
        return res.status(401).send("User is blocked");
    }

    const userToGet = await User.findById(id);

    if (user.role === "admin") {
        return res.status(200).send(userToGet);
    } else {
        if (user._id.toString() !== id) {
            return res.status(403).send("Forbidden");
        } else {
            return res.status(200).send(userToGet);
        }
    }
};

export const getUsers = async (req: Request, res: Response): Promise<any> => { 
    const { userId } = res.locals

    const user = await User.findById(userId);

    if (!user) {
        return res.status(401).send("User not found");
    }

    if (user.isActive) {
        return res.status(401).send("User is blocked");
    }

    if (user.role !== 'admin') { 
        return res.status(403).send("Forbidden");
    }

    const users = await User.find();

    res.status(200).send(users);
}

export const blockUser = async (req: Request, res: Response): Promise<any> => {
    const { id } = req.body;
    const { userId } = res.locals

    const user = await User.findById(userId);

    if (!user) {
        return res.status(401).send("User not found");
    }

    if (user.isActive) {
        return res.status(401).send("User is blocked");
    }

    const userToGet = await User.findById(id);

    if(!userToGet) {
        return res.status(404).send("User to change not found");
    }

    if (user.role === 'admin') {
        await User.findByIdAndUpdate(id, { blocked: !userToGet.isActive });
    } else {
        if (user._id.toString() !== id) {
            return res.status(403).send("Forbidden");
        } else {
            await User.findByIdAndUpdate(id, { blocked: !userToGet.isActive });
        }
    }
};
