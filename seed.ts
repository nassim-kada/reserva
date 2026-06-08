import { config } from "dotenv";
config({ path: ".env" });
import mongoose from "mongoose";
import { User, Doctor, Specialty } from "./lib/models";
import dbConnect from "./lib/dbConnect";

async function seed() {
  await dbConnect();
  console.log("Connected to database...");

  const existingDocs = await Doctor.countDocuments();
  if (existingDocs > 0) {
    console.log("Doctors already exist, skipping seed.");
    process.exit(0);
  }

  const defaultSpecialties = [
    { name: "General Medicine", nameFr: "Médecine Générale", nameAr: "الطب العام" },
    { name: "Cardiology", nameFr: "Cardiologie", nameAr: "طب القلب" },
    { name: "Dermatology", nameFr: "Dermatologie", nameAr: "طب الجلد" },
    { name: "Pediatrics", nameFr: "Pédiatrie", nameAr: "طب الأطفال" },
  ];

  const specialtyDocs = [];
  for (const sp of defaultSpecialties) {
    let doc = await Specialty.findOne({ name: sp.name });
    if (!doc) {
      doc = await Specialty.create(sp);
    }
    specialtyDocs.push(doc);
  }

  for (let i = 1; i <= 5; i++) {
    const user = await User.create({
      name: `Dr. Sample Doctor ${i}`,
      email: `doctor${i}@example.com`,
      passwordHash: "mock-hash",
      role: "doctor",
      phone: `055500000${i}`,
    });

    await Doctor.create({
      userId: user._id,
      specialtyId: specialtyDocs[i % specialtyDocs.length]._id,
      city: "Alger",
      address: `123 Example Street ${i}`,
      clinicName: `Sample Clinic ${i}`,
      phone: `055500000${i}`,
      rating: 4.8,
      reviewCount: 12 + i,
      consultationFee: 2000,
      verificationStatus: "verified",
      dailyPatientLimit: 20,
      currentQueueSize: 2,
    });
  }

  console.log("Seed complete! Added 5 mock doctors.");
  process.exit(0);
}

seed().catch(err => {
  console.error("Seed error:", err);
  process.exit(1);
});
