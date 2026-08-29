const mongoose = require('mongoose');

// ✅ Comment subdocument schema — NOW WITH Name, Email, Hide & Timestamp
const commentSchema = new mongoose.Schema({
  comment: { type: String },
  userId: { type: Object, ref: 'User' },
  isHidden: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  // ✅ NEW: Like support
  likes: { type: Number, default: 0 },
  likedBy: { type: [String], default: [] } // store user IDs who liked
});

// ✅ Main Movie schema
const movieSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Movie title is required"]
  },
  director: {
    type: String,
    required: [true, "Director name is required"]
  },
  year: {
    type: Number,
    required: [true, "Release year is required"]
  },
  description: {
    type: String,
    required: [true, "Description is required"]
  },
  genre: {
    type: String,
    required: [true, "Genre is required"]
  },
  poster: { 
    type: String, 
    default: "" 
  },
  // ✅ NEW: Lock comments toggle
  commentsLocked: {
    type: Boolean,
    default: false // ✅ Unlocked by default
  },
  comments: {
    type: [commentSchema],
    default: []
  },
  likes: { 
    type: Number, 
    default: 0 
  },
  likedBy: { 
  type: [String], 
  default: [] 
  }  
}, { timestamps: true });

module.exports = mongoose.model('Movie', movieSchema);