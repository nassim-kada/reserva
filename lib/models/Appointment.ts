import mongoose from 'mongoose';

export const appointmentSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  scheduledDate: { type: Date, required: true },
  scheduledTime: { type: String },
  queueNumber: { type: Number },
  status: { type: String, enum: ["pending", "confirmed", "in_progress", "completed", "cancelled", "missed"], default: "pending" },
  type: { type: String, enum: ["scheduled", "walk_in"], default: "scheduled" },
  notes: { type: String },
  consultationFee: { type: Number },
  confirmationStatus: { type: String },
  confirmationSentAt: { type: Date },
}, { timestamps: true });

export const Appointment = mongoose.models.Appointment || mongoose.model('Appointment', appointmentSchema);
