import express from "express";
import { blockUser, getUserById, getUsers, loginUser, registerUser } from "../controllers/user";
import { chechToken } from "../middleware/checkToken";

const router = express.Router();

// POST
router.post("/", registerUser);
router.post("/login", loginUser);
router.post("/block", chechToken, blockUser);
// GET

router.get("/", chechToken, getUsers);
router.get("/:id", chechToken, getUserById);

export default router;
