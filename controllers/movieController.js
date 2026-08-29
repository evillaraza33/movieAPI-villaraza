const Movie = require('../models/Movie');

// ✅ Add Movie (ADMIN ONLY) → POST /movies/addMovie
const addMovie = async (req, res) => {
  try {
    const { title, director, year, description, genre, poster } = req.body;
    const movie = await Movie.create({
      title,
      director,
      year,
      description,
      genre,
      poster: poster || ""
    });
    return res.status(201).json(movie);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// ✅ Get All Movies → GET /movies/getMovies
const getMovies = async (req, res) => {
  try {
    const movies = await Movie.find();
    return res.status(200).json({ movies });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// ✅ Get Single Movie → GET /movies/getMovie/:id
const getMovieById = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.status(404).json({ error: "Movie not found" });
    }
    // ✅ Send ALL comments to admin, only visible comments to regular users
    if (!req.user?.isAdmin) {
      movie.comments = movie.comments.filter(c => !c.isHidden);
    }
    return res.status(200).json(movie);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// ✏️ Update Movie (ADMIN ONLY) → PATCH /movies/updateMovie/:id
const updateMovie = async (req, res) => {
  try {
    const updatedMovie = await Movie.findByIdAndUpdate(
      req.params.id,
      {
        title: req.body.title,
        director: req.body.director,
        year: req.body.year,
        genre: req.body.genre,
        description: req.body.description,
        poster: req.body.poster
      },
      { new: true }
    );
    res.status(200).json(updatedMovie);
  } catch (err) {
    res.status(500).json({ error: "Failed to update movie" });
  }
};

// 🗑️ Delete Movie (ADMIN ONLY) → DELETE /movies/deleteMovie/:id
const deleteMovie = async (req, res) => {
  try {
    const movie = await Movie.findByIdAndDelete(req.params.id);
    if (!movie) {
      return res.status(404).json({ error: "Movie not found" });
    }
    return res.status(200).json({
      message: "Movie deleted successfully"
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// 💬 Add Comment → PATCH /movies/addComment/:id
const addComment = async (req, res) => {
  try {
    const { comment } = req.body;
    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.status(404).json({ error: "Movie not found" });
    }

    // ✅ BLOCK NEW COMMENTS IF LOCKED
    if (movie.commentsLocked) {
      return res.status(403).json({ error: "Comments are LOCKED for this movie" });
    }

    // ✅ SAVE BOTH ID + NAME + EMAIL + FLAGS
    movie.comments.push({
      userId: {
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email
      },
      comment: comment,
      isHidden: false, // ✅ Default to visible
      createdAt: new Date() // ✅ Add timestamp
    });
    const updatedMovie = await movie.save();
    return res.status(200).json({
      message: "Comment added successfully",
      updatedMovie
    });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// 📝 Get Comments → GET /movies/getComments/:id
const getComments = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.status(404).json({ error: "Movie not found" });
    }
    return res.status(200).json({
      comments: movie.comments
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// 🔒 Lock/Unlock Comments (ADMIN ONLY) → PATCH /movies/toggleCommentsLock/:id
const toggleCommentsLock = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.status(404).json({ error: "Movie not found" });
    }
    // Toggle the lock status (default to false if not set yet)
    movie.commentsLocked = !movie.commentsLocked;
    await movie.save();
    return res.status(200).json({
      message: movie.commentsLocked ? "Comments LOCKED" : "Comments UNLOCKED",
      commentsLocked: movie.commentsLocked
    });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// 🗑️ Delete Specific Comment (ADMIN ONLY) → PATCH /movies/deleteComment/:movieId/:commentIndex
const deleteComment = async (req, res) => {
  try {
    const { movieId, commentIndex } = req.params;
    const movie = await Movie.findById(movieId);
    if (!movie) {
      return res.status(404).json({ error: "Movie not found" });
    }
    
    if (movie.comments[commentIndex]) {
      movie.comments.splice(commentIndex, 1);
      await movie.save();
      return res.status(200).json({ message: "Comment deleted successfully" });
    }
    return res.status(404).json({ error: "Comment not found" });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// 👁️ Hide/Unhide Comment (ADMIN ONLY) → PATCH /movies/toggleCommentVisibility/:movieId/:commentIndex
const toggleCommentVisibility = async (req, res) => {
  try {
    const { movieId, commentIndex } = req.params;
    const movie = await Movie.findById(movieId);
    if (!movie) {
      return res.status(404).json({ error: "Movie not found" });
    }
    
    if (movie.comments[commentIndex]) {
      movie.comments[commentIndex].isHidden = !movie.comments[commentIndex].isHidden;
      await movie.save();
      return res.status(200).json({ 
        message: movie.comments[commentIndex].isHidden ? "Comment HIDDEN" : "Comment VISIBLE" 
      });
    }
    return res.status(404).json({ error: "Comment not found" });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// ❤️ Like Comment → PATCH /movies/likeComment/:movieId/:commentIndex
const likeComment = async (req, res) => {
  try {
    const { movieId, commentIndex } = req.params;
    const userId = req.user._id.toString();
    const movie = await Movie.findById(movieId);
    
    if (!movie) return res.status(404).json({ error: "Movie not found" });
    
    const comment = movie.comments[commentIndex];
    if (!comment) return res.status(404).json({ error: "Comment not found" });

    // Ensure arrays exist
    if (!comment.likedBy) comment.likedBy = [];
    if (typeof comment.likes !== 'number') comment.likes = 0;

    const alreadyLiked = comment.likedBy.includes(userId);
    
    if (alreadyLiked) {
      // Unlike
      comment.likedBy = comment.likedBy.filter(id => id !== userId);
      comment.likes = Math.max(0, comment.likes - 1);
    } else {
      // Like
      comment.likedBy.push(userId);
      comment.likes += 1;
    }

    await movie.save();
    return res.status(200).json({ 
      likes: comment.likes, 
      liked: !alreadyLiked 
    });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// ❤️ Like MOVIE → PATCH /movies/likeMovie/:id
const likeMovie = async (req, res) => {
  try {
    const movieId = req.params.id;
    const userId = req.user._id.toString();
    const movie = await Movie.findById(movieId);
    
    if (!movie) return res.status(404).json({ error: "Movie not found" });

    // Ensure arrays exist
    if (!movie.likedBy) movie.likedBy = [];
    if (typeof movie.likes !== 'number') movie.likes = 0;

    const alreadyLiked = movie.likedBy.includes(userId);
    
    if (alreadyLiked) {
      // Unlike
      movie.likedBy = movie.likedBy.filter(id => id !== userId);
      movie.likes = Math.max(0, movie.likes - 1);
    } else {
      // Like
      movie.likedBy.push(userId);
      movie.likes += 1;
    }

    await movie.save();
    return res.status(200).json({ 
      likes: movie.likes, 
      liked: !alreadyLiked 
    });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};


module.exports = {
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
};