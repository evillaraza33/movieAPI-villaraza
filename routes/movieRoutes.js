const express = require('express');
// ✅ Import controller functions — ADD likeComment HERE!
const {
  addMovie,
  getMovies,
  getMovieById,
  updateMovie,      
  deleteMovie,      
  addComment,       
  getComments,
  toggleCommentsLock,
  deleteComment,
  toggleCommentVisibility,
  likeComment,
  likeMovie 
} = require('../controllers/movieController');

// ✅ Import middleware
const { authenticate, isAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// Routes
router.post('/addMovie', authenticate, isAdmin, addMovie);
router.get('/getMovies', authenticate, getMovies);
router.get('/getMovie/:id', authenticate, getMovieById);
router.patch('/updateMovie/:id', authenticate, isAdmin, updateMovie);
router.delete('/deleteMovie/:id', authenticate, isAdmin, deleteMovie);

// ✅ NEW Admin Comment Routes
router.patch('/toggleCommentsLock/:id', authenticate, isAdmin, toggleCommentsLock);
router.patch('/deleteComment/:movieId/:commentIndex', authenticate, isAdmin, deleteComment);
router.patch('/toggleCommentVisibility/:movieId/:commentIndex', authenticate, isAdmin, toggleCommentVisibility);

// Comment routes
router.patch('/addComment/:id', authenticate, addComment);
router.get('/getComments/:id', authenticate, getComments);

// ❤️ Like Comment
router.patch('/likeComment/:movieId/:commentIndex', authenticate, likeComment);

// ❤️ Like MOVIE
router.patch('/likeMovie/:id', authenticate, likeMovie);

module.exports = router;