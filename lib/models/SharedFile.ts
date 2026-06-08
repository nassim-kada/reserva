import mongoose from 'mongoose';

export const sharedFileSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  fileUrl: { type: String, required: true },
  fileName: { type: String, required: true },
  fileType: { type: String },
  fileSize: { type: Number },
  notes: { type: String },
}, { timestamps: true });

export const SharedFile = mongoose.models.SharedFile || mongoose.model('SharedFile', sharedFileSchema);
