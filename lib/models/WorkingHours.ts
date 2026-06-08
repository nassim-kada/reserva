import mongoose from 'mongoose';

export const workingHoursSchema = new mongoose.Schema({
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  dayOfWeek: { type: Number, required: true },
  openTime: { type: String, required: true },
  closeTime: { type: String, required: true },
  isOff: { type: Boolean, default: false },
});

export const WorkingHours = mongoose.models.WorkingHours || mongoose.model('WorkingHours', workingHoursSchema);
