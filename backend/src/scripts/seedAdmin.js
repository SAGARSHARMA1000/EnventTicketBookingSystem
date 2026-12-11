import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';

dotenv.config();

async function seedAdmin() {
  const name = process.env.ADMIN_NAME || 'Admin User';
  const email = (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || 'Admin@123';

  try {
    await connectDB();

    let admin = await User.findOne({ email });
    if (admin) {
      admin.name = name;
      admin.role = 'admin';
      admin.password = password;
      await admin.save();
      console.log(`Admin user updated: ${email}`);
    } else {
      admin = await User.create({
        name,
        email,
        password,
        role: 'admin',
      });
      console.log(`Admin user created: ${email}`);
    }
  } catch (err) {
    console.error('Failed to seed admin:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedAdmin();
