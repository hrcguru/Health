import Patient from "../models/patientSchema.js";
import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";

// Add patient
export const addPatient = catchAsyncErrors(async (req, res) => {
  const data = await Patient.create(req.body);
  res.status(201).json({ message: "Patient added", data });
});

// Get all patients with optional search, pagination, sorting
export const getAllPatients = catchAsyncErrors(async (req, res) => {
  const { search, page = 1, limit = 1000000 } = req.query;

  const query = search
    ? {
        $or: [
          { name: { $regex: search, $options: "i" } },
          { medicalHistory: { $regex: search, $options: "i" } },
          { patientId: { $regex: search, $options: "i" } },
          { 'contactInfo.phone': { $regex: search, $options: "i" } },
          { 'contactInfo.email': { $regex: search, $options: "i" } },
        ],
      }
    : {};

  const patients = await Patient.find(query)
    .skip((page - 1) * limit)
    .limit(Number(limit))
    .sort({ createdAt: -1 });

  const total = await Patient.countDocuments(query);

  res.status(200).json({ 
    success: true,
    total, 
    page: Number(page), 
    limit: Number(limit), 
    patients 
  });
});

// Get single patient by ID
export const getPatientById = catchAsyncErrors(async (req, res) => {
  const patient = await Patient.findById(req.params.id);
  if (!patient) {
    return res.status(404).json({ 
      success: false,
      message: "Patient not found" 
    });
  }
  res.status(200).json({ 
    success: true,
    patient 
  });
});

// Update patient by ID
export const updatePatient = catchAsyncErrors(async (req, res) => {
  const updates = req.body;

  const patient = await Patient.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  if (!patient) {
    return res.status(404).json({ 
      success: false,
      message: "Patient not found" 
    });
  }

  res.status(200).json({ 
    success: true,
    message: "Patient updated successfully", 
    patient 
  });
});

// Delete patient by ID
export const deletePatient = catchAsyncErrors(async (req, res) => {
  const patient = await Patient.findByIdAndDelete(req.params.id);
  if (!patient) {
    return res.status(404).json({ 
      success: false,
      message: "Patient not found" 
    });
  }
  res.status(200).json({ 
    success: true,
    message: "Patient deleted successfully", 
    patient 
  });
});

// --- Analytics / Aggregations ---

// 1. Number of patients per condition (disease)
export const patientsPerCondition = catchAsyncErrors(async (req, res) => {
  const result = await Patient.aggregate([
    {
      $group: {
        _id: "$disease",
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
  ]);
  res.status(200).json({
    success: true,
    result
  });
});

// 2. Most prescribed medications
export const mostPrescribedMedications = catchAsyncErrors(async (req, res) => {
  const result = await Patient.aggregate([
    { $unwind: "$prescriptions" },
    {
      $group: {
        _id: "$prescriptions",
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
    { $limit: 10 },
  ]);
  res.status(200).json({
    success: true,
    result
  });
});

// 3. Average patient age per department
export const averageAgePerDepartment = catchAsyncErrors(async (req, res) => {
  const result = await Patient.aggregate([
    {
      $group: {
        _id: "$department",
        averageAge: { $avg: "$age" },
      },
    },
    {
      $project: {
        _id: 0,
        department: "$_id",
        averageAge: { $round: ["$averageAge", 2] },
      },
    },
  ]);
  res.status(200).json({
    success: true,
    result
  });
});

// 4. Frequency of visits per month
export const visitsPerMonth = catchAsyncErrors(async (req, res) => {
  const result = await Patient.aggregate([
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m", date: "$visitDate" } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);
  res.status(200).json({
    success: true,
    result
  });
});