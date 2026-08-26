const express = require('express');
const {
  addMovie,
  getMovies,
  getMovieById,
  updateMovie,      
  deleteMovie,      
  addComment,       
  getComments       
} = require('../controllers/movieController');
const authenticate = require('../middleware/authMiddleware');
const isAdmin = require('../middleware/adminMiddleware');

const router = express.Router();

// Existing routes
router.post('/addMovie', authenticate, isAdmin, addMovie);
router.get('/getMovies', authenticate, getMovies);
router.get('/getMovie/:id', authenticate, getMovieById);

// ✅ NEW Admin routes
router.patch('/updateMovie/:id', authenticate, isAdmin, updateMovie);
router.delete('/deleteMovie/:id', authenticate, isAdmin, deleteMovie);

// ✅ NEW Comment routes — ANY authenticated user
router.patch('/addComment/:id', authenticate, addComment);
router.get('/getComments/:id', authenticate, getComments);

module.exports = router;