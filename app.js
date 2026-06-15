const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const path = require('path');
const fs = require('fs');

const app = express();
const DATA_PATH = path.join(__dirname, 'data', 'movies.json');

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: 'movie-watchlist-secret-key',
    resave: false,
    saveUninitialized: false
}));
app.use(flash());

app.use((req, res, next) => {
    res.locals.success = req.flash('success');
    res.locals.error = req.flash('error');
    next();
});

app.use(express.static(path.join(__dirname, 'public')));

function readMovies() {
    const data = fs.readFileSync(DATA_PATH, 'utf-8');
    return JSON.parse(data);
}

function writeMovies(movies) {
    fs.writeFileSync(DATA_PATH, JSON.stringify(movies, null, 2), 'utf-8');
}

function findMovieById(id) {
    const numId = Number(id);
    if (Number.isNaN(numId)) return null;
    return readMovies().find(m => m.id === numId) || null;
}

const VALID_GENRES = ['action', 'drama', 'sci-fi'];
const DEFAULT_POSTER = 'https://placehold.co/300x450/png?text=No+Image';

function resolveMovieImage(image, title = 'Movie') {
    const trimmed = (image || '').trim();
    if (!trimmed) {
        const label = encodeURIComponent(String(title).slice(0, 40) || 'No Image');
        return `https://placehold.co/300x450/png?text=${label}`;
    }
    if (trimmed.includes('via.placeholder.com')) {
        try {
            const url = new URL(trimmed);
            const text = url.searchParams.get('text') || title || 'No Image';
            return `https://placehold.co/300x450/png?text=${encodeURIComponent(text)}`;
        } catch {
            return DEFAULT_POSTER;
        }
    }
    return trimmed;
}

function withResolvedImages(movies) {
    return movies.map(movie => ({
        ...movie,
        image: resolveMovieImage(movie.image, movie.title)
    }));
}

function validateMovieBody(body) {
    const errors = {};
    const title = (body.title || '').trim();
    const genre = (body.genre || '').trim().toLowerCase();
    const year = Number(body.year);
    const description = (body.description || '').trim();
    const rating = body.rating === '' || body.rating === undefined ? NaN : Number(body.rating);
    const currentYear = new Date().getFullYear();

    if (!title) {
        errors.title = 'Title is required';
    }
    if (!genre || !VALID_GENRES.includes(genre)) {
        errors.genre = 'Please select a valid genre';
    }
    if (!body.year || Number.isNaN(year) || year < 1900 || year > currentYear) {
        errors.year = `Year must be between 1900 and ${currentYear}`;
    }
    if (!description) {
        errors.description = 'Description is required';
    }
    if (Number.isNaN(rating) || rating < 0 || rating > 10) {
        errors.rating = 'Rating must be between 0 and 10';
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors,
        title,
        genre,
        year,
        description,
        rating
    };
}

function buildAddForm(body = {}) {
    return {
        title: body.title || '',
        status: body.status === 'watched' ? 'watched' : 'not-watched',
        genre: body.genre || '',
        posterUrl: body.posterUrl || '',
        year: body.year || '',
        description: body.description || '',
        rating: body.rating ?? ''
    };
}

function buildEditForm(body = {}, movie = {}) {
    return {
        title: body.title !== undefined ? body.title : (movie.title || ''),
        status: body.status !== undefined
            ? body.status
            : (movie.watched ? 'Watched' : 'Not Watched'),
        genre: body.genre !== undefined ? body.genre : (movie.genre || ''),
        posterUrl: body.posterUrl !== undefined ? body.posterUrl : (movie.image || ''),
        year: body.year !== undefined ? body.year : (movie.year || ''),
        description: body.description !== undefined ? body.description : (movie.description || ''),
        rating: body.rating !== undefined ? body.rating : (movie.rating ?? '')
    };
}

function validationFlashMessage(errors) {
    if (errors.title || errors.genre) {
        return 'Please provide a valid Title and Genre';
    }
    return 'Please correct the errors in the form before submitting.';
}

function renderAddForm(res, { form = {}, errors = {}, formAlert = '' } = {}) {
    if (formAlert) {
        res.locals.error = [formAlert];
    }
    res.render('add-movie', {
        title: 'Add Movie',
        page: 'movies',
        form: buildAddForm(form),
        errors,
        formAlert
    });
}

function renderEditForm(res, movie, { form = {}, errors = {}, formAlert = '' } = {}) {
    if (formAlert) {
        res.locals.error = [formAlert];
    }
    res.render('edit-movie', {
        title: 'Edit Movie',
        page: 'movies',
        movie,
        form: buildEditForm(form, movie),
        errors,
        formAlert
    });
}

// API Routes
app.get('/api/movies', (req, res) => {
    res.json(readMovies());
});

app.post('/api/movies', (req, res) => {
    const movies = readMovies();
    const newMovie = { id: Date.now(), ...req.body };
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

app.delete('/api/movies/:id', (req, res) => {
    const id = Number(req.params.id);
    writeMovies(readMovies().filter(m => m.id !== id));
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
    const search = (req.query.search || '').trim();
    const genre = (req.query.genre || '').trim();
    const status = (req.query.status || '').trim();
    const sort = req.query.sort || 'newest';
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const perPage = 12;

    let filteredMovies = readMovies();

    if (search) {
        const searchTerm = search.toLowerCase();
        filteredMovies = filteredMovies.filter(m =>
            m.title.toLowerCase().includes(searchTerm)
        );
    }

    if (genre) {
        filteredMovies = filteredMovies.filter(m =>
            m.genre.toLowerCase() === genre.toLowerCase()
        );
    }

    if (status === 'watched') {
        filteredMovies = filteredMovies.filter(m => m.watched);
    } else if (status === 'not-watched') {
        filteredMovies = filteredMovies.filter(m => !m.watched);
    }

    if (sort === 'oldest') {
        filteredMovies.sort((a, b) => a.year - b.year);
    } else {
        filteredMovies.sort((a, b) => b.year - a.year);
    }

    const totalMovies = filteredMovies.length;
    const watchedCount = filteredMovies.filter(m => m.watched).length;
    const totalPages = Math.max(1, Math.ceil(totalMovies / perPage));
    const currentPage = Math.min(page, totalPages);
    const startIndex = (currentPage - 1) * perPage;
    const movies = filteredMovies.slice(startIndex, startIndex + perPage);

    res.render('movies', {
        title: 'Movies',
        page: 'movies',
        movies: withResolvedImages(movies),
        currentPage,
        totalPages,
        totalMovies,
        watchedCount,
        search,
        genre,
        status,
        sort
    });
});

app.get('/movies/edit/:id', (req, res) => {
    const movie = findMovieById(req.params.id);
    if (!movie) {
        req.flash('error', 'Movie not found.');
        return res.redirect('/movies');
    }
    renderEditForm(res, movie);
});

app.post('/movies/edit/:id', (req, res) => {
    const id = Number(req.params.id);
    const movies = readMovies();
    const index = movies.findIndex(m => m.id === id);

    if (index === -1) {
        req.flash('error', 'Movie not found.');
        return res.redirect('/movies');
    }

    const movie = movies[index];
    const validation = validateMovieBody(req.body);

    if (!validation.isValid) {
        req.flash('error', validationFlashMessage(validation.errors));
        return renderEditForm(res, movie, {
            form: req.body,
            errors: validation.errors,
            formAlert: validationFlashMessage(validation.errors)
        });
    }

    const { title, status, posterUrl } = req.body;

    movies[index] = {
        ...movie,
        title: validation.title,
        genre: validation.genre,
        year: validation.year,
        rating: validation.rating,
        description: validation.description,
        watched: status === 'Watched',
        image: resolveMovieImage((posterUrl || '').trim(), validation.title) || movie.image
    };

    writeMovies(movies);
    req.flash('success', 'Movie updated successfully.');
    res.redirect(`/movies/${id}`);
});

app.post('/movies/delete/:id', (req, res) => {
    const id = Number(req.params.id);
    const movies = readMovies();
    const movie = movies.find(m => m.id === id);

    if (!movie) {
        req.flash('error', 'Movie not found.');
        return res.redirect('/movies');
    }

    writeMovies(movies.filter(m => m.id !== id));
    req.flash('success', 'Movie deleted successfully.');
    res.redirect('/movies');
});

app.post('/movies/toggle-status/:id', (req, res) => {
    const id = Number(req.params.id);
    const movies = readMovies();
    const index = movies.findIndex(m => m.id === id);

    if (index === -1) {
        req.flash('error', 'Movie not found.');
        return res.redirect('/movies');
    }

    movies[index].watched = !movies[index].watched;
    writeMovies(movies);

    const statusMessage = movies[index].watched
        ? 'Movie marked as watched.'
        : 'Movie marked as not watched.';
    req.flash('success', statusMessage);
    res.redirect(`/movies/${id}`);
});

app.get('/movies/:id', (req, res) => {
    const movie = findMovieById(req.params.id);
    if (!movie) {
        req.flash('error', 'Movie not found.');
        return res.redirect('/movies');
    }
    res.render('movie-details', {
        title: movie.title,
        page: 'movies',
        movie: { ...movie, image: resolveMovieImage(movie.image, movie.title) }
    });
});

app.get('/add-movie', (req, res) => {
    renderAddForm(res);
});

app.post('/add-movie', (req, res) => {
    const validation = validateMovieBody(req.body);

    if (!validation.isValid) {
        req.flash('error', validationFlashMessage(validation.errors));
        return renderAddForm(res, {
            form: req.body,
            errors: validation.errors,
            formAlert: validationFlashMessage(validation.errors)
        });
    }

    const movies = readMovies();
    const isDuplicate = movies.some(m => m.title.toLowerCase() === validation.title.toLowerCase());
    if (isDuplicate) {
        req.flash('error', 'This movie already exists in your watchlist!');
        return renderAddForm(res, { form: req.body, formAlert: 'Movie already exists' });
    }

    const { status, posterUrl } = req.body;
    const newMovie = {
        id: Date.now(),
        title: validation.title,
        genre: validation.genre,
        year: validation.year,
        rating: validation.rating,
        description: validation.description,
        watched: status === 'watched',
        image: resolveMovieImage((posterUrl || '').trim(), validation.title)
    };

    movies.push(newMovie);
    writeMovies(movies);
    req.flash('success', 'Movie added successfully.');
    res.redirect('/movies');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
