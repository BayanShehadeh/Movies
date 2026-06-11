const express = require('express');
const app = express();
const path = require('path');

// ═══════════════════════════════
// Settings
// ═══════════════════════════════
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ═══════════════════════════════
// Static Files
// ═══════════════════════════════
app.use(express.static(path.join(__dirname, 'public')));

// ═══════════════════════════════
// Middleware
// ═══════════════════════════════
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ═══════════════════════════════
// Routes
// ═══════════════════════════════

// Home
app.get('/', (req, res) => {
    res.render('index', { title: 'Movie Watchlist - ASAS', page: 'home' });
});

// About
app.get('/about', (req, res) => {
    res.render('about', { title: 'About', page: 'about' });
});

// Movies List
app.get('/movies', (req, res) => {
    res.render('movies', { title: 'Movies', page: 'movies' });
});

// Movie Details
app.get('/movie-details', (req, res) => {
    res.render('movie-details', { title: 'Movie Details', page: 'movies' });
});

// Add Movie
app.get('/add-movie', (req, res) => {
    res.render('add-movie', { title: 'Add Movie', page: 'movies' });
});

// Edit Movie
app.get('/edit-movie', (req, res) => {
    res.render('edit-movie', { title: 'Edit Movie', page: 'movies' });
});


// ═══════════════════════════════
// Server
// ═══════════════════════════════
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});