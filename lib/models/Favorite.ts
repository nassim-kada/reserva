import mongoose from 'mongoose';

export const favoriteSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
}, { timestamps: true });

export const Favorite = mongoose.models.Favorite || mongoose.model('Favorite', favoriteSchema);
