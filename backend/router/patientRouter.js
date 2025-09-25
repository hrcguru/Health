import express from "express";
import {
  addPatient,
  getAllPatients,
  getPatientById,
  updatePatient,
  deletePatient,
  patientsPerCondition,
  mostPrescribedMedications,
  averageAgePerDepartment,
  visitsPerMonth,
  
} from "../controller/patientController.js";

const router = express.Router();

router.post("/add", addPatient);
router.get("/", getAllPatients);
router.get("/:id", getPatientById);
router.put("/:id", updatePatient);
router.delete("/:id", deletePatient);


// Analytics routes
router.get("/analytics/patients-per-condition", patientsPerCondition);
router.get("/analytics/most-prescribed-medications", mostPrescribedMedications);
router.get("/analytics/average-age-per-department", averageAgePerDepartment);
router.get("/analytics/visits-per-month", visitsPerMonth);

export default router;
