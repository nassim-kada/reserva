import mongoose from 'mongoose';

export const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  phone: { type: String },
  role: { type: String, enum: ['patient', 'doctor', 'admin'], default: 'patient' },
  avatarUrl: { type: String },
  birthdate: { type: String },
  sex: { type: String, enum: ['male', 'female'] },
  bloodType: { type: String },
  wilaya: { type: String },
  allergies: { type: String },
  chronicConditions: { type: String },
}, { timestamps: true });

export const User = mongoose.models.User || mongoose.model('User', userSchema);
