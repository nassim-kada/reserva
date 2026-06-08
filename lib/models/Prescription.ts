import mongoose from 'mongoose';

export const prescriptionSchema = new mongoose.Schema({
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  patientName: { type: String, required: true },
  patientAge: { type: Number },
  patientGender: { type: String },
  patientWeight: { type: String },
  diagnosis: { type: String },
  medications: { type: Array, default: [] },
  prescriptionDate: { type: Date, required: true },
  notes: { type: String },
}, { timestamps: true });

export const Prescription = mongoose.models.Prescription || mongoose.model('Prescription', prescriptionSchema);
