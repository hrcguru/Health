import mongoose from "mongoose";


const patientSchema = new mongoose.Schema({
  patientId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  age: { type: Number },
  gender: { type: String },
  contactInfo: {
    phone: String,
    email: String,
    address: String,
  },
  department: {
  type: String,
  required: true
},
  allergies: [String],
  medicalHistory: [String],
  prescriptions: [String],
  doctorNotes: [String],
  visitDates: [Date],
}, {
  timestamps: true,
});

export const Patient = mongoose.model("Patient", patientSchema);
export default Patient;