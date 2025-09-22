import express from "express";
import { handleNotificationAction} from "../controllers/wear.controller.js"

const router = express.Router();

router.post("/wearableAction", handleNotificationAction);

export default router;