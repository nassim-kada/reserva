import mongoose from 'mongoose';

export const prescriptionTemplateSchema = new mongoose.Schema({
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  name: { type: String, required: true },
  diagnosis: { type: String },
  medications: { type: Array, default: [] },
  notes: { type: String },
}, { timestamps: true });

export const PrescriptionTemplate = mongoose.models.PrescriptionTemplate || mongoose.model('PrescriptionTemplate', prescriptionTemplateSchema);
