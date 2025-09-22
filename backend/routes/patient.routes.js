import express from "express";
import { registerPatient, patientData } from "../controllers/patient.controller.js"

const router = express.Router();

router.post("/register_patient", registerPatient);
router.post("/getPatientData", patientData);

export default router;