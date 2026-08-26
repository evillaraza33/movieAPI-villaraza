require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose'); // ← added so we can export it
const connectDB = require('./config/db');

// Import routes
const userRoutes = require('./routes/userRoutes');
const movieRoutes = require('./routes/movieRoutes');

connectDB();

const app = express();
const PORT = process.env.PORT || 4000; // ← kept your original 4000 as default

// Middleware
app.use(cors());
app.use(express.json());

// Mount routes
app.use('/users', userRoutes);
app.use('/movies', movieRoutes);


if (require.main === module) {
  app.listen(PORT, () => 
    console.log(`🚀 API is now online on port ${PORT}`)
  );
}

module.exports = { app, mongoose };