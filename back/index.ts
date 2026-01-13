import express, { Request, Response } from "express";
import mongoose, { get } from "mongoose";
import { configDotenv } from "dotenv";
import cors from "cors";
import userRouter from "./routers/user";

configDotenv();

export const { JWT_SECRET } = process.env;

export const app = express();
const port = process.env.PORT || 3001;
app.use(
    cors({
        origin: "*",
    })
);
app.use(express.json());
const mongoDB= process.env.MONGO_DB;
mongoose.connect((mongoDB as string)).catch((err) => console.log(err));

mongoose.connection.once("open", () => {
    console.log("Connected to MongoDB");
});

app.use("/api/user", userRouter);

app.listen(port, () => console.log("Express server is starting at 3001"));
