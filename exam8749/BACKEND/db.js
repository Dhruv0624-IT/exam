const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

mongoose.set('strictQuery', true);

async function connectDB() {
  if (!MONGO_URI) {
    console.error('Missing MONGO_URI environment variable. Please create a .env with MONGO_URI.');
    process.exit(1);
  }
  try {
    // Recent MongoDB drivers no longer accept the legacy options
    // `useNewUrlParser` and `useUnifiedTopology`. Call connect without them.
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB connected to', MONGO_URI);
  } catch (err) {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  }
}

module.exports = connectDB;
