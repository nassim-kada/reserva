import mongoose from 'mongoose';

export const doctorSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  specialtyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Specialty', required: true },
  clinicName: { type: String },
  city: { type: String, required: true },
  address: { type: String },
  phone: { type: String },
  avatarUrl: { type: String },
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  consultationFee: { type: Number },
  isOpen: { type: Boolean, default: false },
  currentQueueSize: { type: Number, default: 0 },
  estimatedWaitMinutes: { type: Number, default: 0 },
  verificationStatus: { type: String, enum: ['pending', 'verified', 'suspended'], default: 'pending' },
  bio: { type: String },
  latitude: { type: Number },
  longitude: { type: Number },
  consultationDurationMinutes: { type: Number, default: 15 },
  isAcceptingPatients: { type: Boolean, default: true },
  dailyPatientLimit: { type: Number },
}, { timestamps: true });

export const Doctor = mongoose.models.Doctor || mongoose.model('Doctor', doctorSchema);
