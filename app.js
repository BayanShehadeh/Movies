const express = require('express');
const app = express();
const path = require('path');
const fs = require('fs');
// Setting
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const DATA_PATH = path.join(__dirname, 'data', 'movies.json');

function readMovies() {
    const data = fs.readFileSync(DATA_PATH, 'utf-8');
    return JSON.parse(data);
}

function writeMovies(movies) {
    fs.writeFileSync(DATA_PATH, JSON.stringify(movies, null, 2), 'utf-8');
}

// API Routes
app.get('/api/movies', (req, res) => {
    const movies = readMovies();
    res.json(movies);
});

app.post('/api/movies', (req, res) => {
    const movies = readMovies();
    const newMovie = {
        id: Date.now(),
        ...req.body
    };
    movies.push(newMovie);
    writeMovies(movies);
    res.json({ success: true, movie: newMovie });
});

app.put('/api/movies/:id', (req, res) => {
    const movies = readMovies();
    const id = Number(req.params.id);
    const index = movies.findIndex(m => m.id === id);
    if (index === -1) {
        return res.status(404).json({ success: false, message: 'Movie not found' });
    }
    movies[index] = { ...movies[index], ...req.body };
    writeMovies(movies);
    res.json({ success: true, movie: movies[index] });
});

// DELETE 
app.delete('/api/movies/:id', (req, res) => {
    let movies = readMovies();
    const id = Number(req.params.id);
    movies = movies.filter(m => m.id !== id);
    writeMovies(movies);
    res.json({ success: true });
});

// Page Routes
app.get('/', (req, res) => {
    res.render('index', { title: 'Movie Watchlist - ASAS', page: 'home' });
});

app.get('/about', (req, res) => {
    res.render('about', { title: 'About', page: 'about' });
});

app.get('/movies', (req, res) => {
    res.render('movies', { title: 'Movies', page: 'movies' });
});

app.get('/movie-details/:id', (req, res) => {
    res.render('movie-details', { title: 'Movie Details', page: 'movies' });
});

app.get('/add-movie', (req, res) => {
    res.render('add-movie', { title: 'Add Movie', page: 'movies' });
});

app.get('/edit-movie/:id', (req, res) => {
    res.render('edit-movie', { title: 'Edit Movie', page: 'movies' });
});

// Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});