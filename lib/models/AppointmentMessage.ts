import mongoose from 'mongoose';

export const appointmentMessageSchema = new mongoose.Schema({
  appointmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', required: true },
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  senderRole: { type: String, enum: ['doctor', 'patient'], required: true },
  body: { type: String, required: true },
}, { timestamps: true });

export const AppointmentMessage = mongoose.models.AppointmentMessage || mongoose.model('AppointmentMessage', appointmentMessageSchema);
