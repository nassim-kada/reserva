import mongoose from 'mongoose';

export const specialtySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  nameAr: { type: String },
  nameFr: { type: String },
  icon: { type: String },
  doctorCount: { type: Number, default: 0 },
});

export const Specialty = mongoose.models.Specialty || mongoose.model('Specialty', specialtySchema);
