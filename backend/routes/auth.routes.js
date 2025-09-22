import express from "express";
import { handleLogin, handleLogout, handleSignup, checkAuth } from "../controllers/auth.controller.js"
import {protectRoute} from "../middleware/auth.js";

const router = express.Router();

router.post("/signup", handleSignup);
router.post("/login", handleLogin);
router.post("/logout", handleLogout);
router.post("/check", protectRoute, checkAuth);

export default router;