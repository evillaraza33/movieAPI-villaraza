const Movie = require('../models/Movie');

// ✅ Add Movie (ADMIN ONLY) → POST /movies/addMovie
const addMovie = async (req, res) => {
  try {
    const { title, director, year, description, genre } = req.body;

    const movie = await Movie.create({
      title,
      director,
      year,
      description,
      genre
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
    return res.status(200).json(movie);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// ✏️ NEW: Update Movie (ADMIN ONLY) → PATCH /movies/updateMovie/:id
const updateMovie = async (req, res) => {
  try {
    const { title, director, year, description, genre } = req.body;

    const updatedMovie = await Movie.findByIdAndUpdate(
      req.params.id,
      { title, director, year, description, genre },
      { new: true, runValidators: true }
    );

    if (!updatedMovie) {
      return res.status(404).json({ error: "Movie not found" });
    }

    // ✅ Exact response format from screenshot
    return res.status(200).json({
      message: "Movie updated successfully",
      updatedMovie
    });

  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// 🗑️ NEW: Delete Movie (ADMIN ONLY) → DELETE /movies/deleteMovie/:id
const deleteMovie = async (req, res) => {
  try {
    const movie = await Movie.findByIdAndDelete(req.params.id);

    if (!movie) {
      return res.status(404).json({ error: "Movie not found" });
    }

    // ✅ Exact response format from screenshot
    return res.status(200).json({
      message: "Movie deleted successfully"
    });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// 💬 NEW: Add Comment → PATCH /movies/addComment/:id
const addComment = async (req, res) => {
  try {
    const { comment } = req.body;

    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.status(404).json({ error: "Movie not found" });
    }

    // Push new comment with userId from logged-in user
    movie.comments.push({
      userId: req.user._id,
      comment: comment
    });

    const updatedMovie = await movie.save();

    // ✅ Exact response format from screenshot
    return res.status(200).json({
      message: "comment added successfully",
      updatedMovie
    });

  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// 📝 NEW: Get Comments → GET /movies/getComments/:id
const getComments = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.status(404).json({ error: "Movie not found" });
    }

    // ✅ Exact response format — just the comments array
    return res.status(200).json({
      comments: movie.comments
    });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// ✅ Export ALL functions
module.exports = {
  addMovie,
  getMovies,
  getMovieById,
  updateMovie,      
  deleteMovie,      
  addComment,       
  getComments       
};