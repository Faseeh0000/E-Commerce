import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import connectDB from './config/db.js';
import startAgenda from './jobs/index.js';

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  await startAgenda();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
