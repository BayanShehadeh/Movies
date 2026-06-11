// Theme Toggle
if (localStorage.getItem("theme") === "light") {
    document.body.classList.add("light-mode");
}
const themeBtn = document.querySelector(".theme-btn");
const themeIcon = themeBtn?.querySelector("i");
if (themeIcon) {
    const isLight = document.body.classList.contains("light-mode");
    themeIcon.classList.toggle("ri-moon-fill", !isLight);
    themeIcon.classList.toggle("ri-sun-fill", isLight);
}
if (themeBtn) {
    themeBtn.addEventListener("click", () => {
        document.body.classList.toggle("light-mode");
        const isLight = document.body.classList.contains("light-mode");
        if (themeIcon) {
            themeIcon.classList.toggle("ri-moon-fill", !isLight);
            themeIcon.classList.toggle("ri-sun-fill", isLight);
        }
        localStorage.setItem("theme", isLight ? "light" : "dark");
    });
}

// API Helpers

async function apiGetMovies() {
    const res = await fetch('/api/movies');
    return await res.json();
}
async function apiAddMovie(movie) {
    const res = await fetch('/api/movies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(movie)
    });
    return await res.json();
}
async function apiUpdateMovie(id, movie) {
    const res = await fetch(`/api/movies/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(movie)
    });
    return await res.json();
}
async function apiDeleteMovie(id) {
    const res = await fetch(`/api/movies/${id}`, {
        method: 'DELETE'
    });
    return await res.json();
}

// Movies Page

const moviesGrid = document.getElementById("moviesGrid");
const searchInput = document.getElementById("searchInput");
const genreFilter = document.getElementById("genreFilter");
const statusFilter = document.getElementById("statusFilter");
const sortFilter = document.getElementById("sortFilter");
const moviesStatus = document.getElementById("moviesStatus");

let allMovies = [];

function renderMovies(movieList = allMovies) {
    if (!moviesGrid) return;
    moviesGrid.innerHTML = "";
    if (movieList.length === 0) {
        moviesStatus.textContent = "No movies found";
        return;
    }
    const watchedCount = movieList.filter(m => m.watched).length;
    moviesStatus.textContent = `${movieList.length} movies • ${watchedCount} watched`;
    movieList.forEach(movie => {
        moviesGrid.innerHTML += `
<a href="/movie-details?id=${movie.id}" style="text-decoration:none; color:inherit;">
    <div class="movie-card">
        <div class="movie-poster">
            <img src="${movie.image}" alt="${movie.title}">
            <span class="movie-badge ${movie.watched ? 'badge-watched' : 'badge-not-watched'}">
                ${movie.watched ? 'Watched' : 'Not Watched'}
            </span>
        </div>
        <div class="movie-info">
            <h3 class="movie-title">${movie.title}</h3>
            <p class="movie-meta">${movie.genre} • ${movie.year}</p>
            <div class="movie-rating">
                <span class="rating-circle">${movie.rating}</span>
            </div>
        </div>
    </div>
</a>`;
    });
}

function filterMovies() {
    let filtered = [...allMovies];
    const searchTerm = searchInput.value.toLowerCase();
    filtered = filtered.filter(m => m.title.toLowerCase().includes(searchTerm));
    if (genreFilter.value !== "") {
        filtered = filtered.filter(m => m.genre.toLowerCase() === genreFilter.value.toLowerCase());
    }
    if (statusFilter.value === "watched") {
        filtered = filtered.filter(m => m.watched);
    } else if (statusFilter.value === "not-watched") {
        filtered = filtered.filter(m => !m.watched);
    }
    if (sortFilter.value === "newest") {
        filtered.sort((a, b) => b.year - a.year);
    } else if (sortFilter.value === "oldest") {
        filtered.sort((a, b) => a.year - b.year);
    }
    renderMovies(filtered);
}

if (moviesGrid) {
    apiGetMovies().then(movies => {
        allMovies = movies;
        renderMovies();
    });
    if (searchInput) searchInput.addEventListener("input", filterMovies);
    if (genreFilter) genreFilter.addEventListener("change", filterMovies);
    if (statusFilter) statusFilter.addEventListener("change", filterMovies);
    if (sortFilter) sortFilter.addEventListener("change", filterMovies);
}

const clearFiltersBtn = document.getElementById("clearFiltersBtn");
if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener("click", () => {
        searchInput.value = "";
        genreFilter.value = "";
        statusFilter.value = "";
        sortFilter.value = "newest";
        renderMovies(allMovies);
    });
}

// Add Movie Page
const addMovieForm = document.getElementById("addMovieForm");
if (addMovieForm) {
    const titleInput       = document.getElementById("title");
    const statusInput      = document.getElementById("status");
    const genreInput       = document.getElementById("genre");
    const posterInput      = document.getElementById("posterUrl");
    const yearInput        = document.getElementById("year");
    const descriptionInput = document.getElementById("description");
    const ratingInput      = document.getElementById("rating");
    const titleError       = document.getElementById("titleError");
    const genreError       = document.getElementById("genreError");
    const yearError        = document.getElementById("yearError");
    const descriptionError = document.getElementById("descriptionError");
    const ratingError      = document.getElementById("ratingError");
    const charCounter      = document.getElementById("charCounter");

    descriptionInput.addEventListener("input", () => {
        charCounter.textContent = `${descriptionInput.value.length} / 300`;
    });

    function clearErrors() {
        titleError.textContent       = "";
        genreError.textContent       = "";
        yearError.textContent        = "";
        descriptionError.textContent = "";
        ratingError.textContent      = "";
    }
    function validateForm() {
        clearErrors();
        let isValid = true;
        if (titleInput.value.trim() === "") {
            titleError.textContent = "Title is required";
            isValid = false;
        }
        if (genreInput.value === "") {
            genreError.textContent = "Please select a genre";
            isValid = false;
        }
        const year = Number(yearInput.value);
        const currentYear = new Date().getFullYear();
        if (yearInput.value === "" || year < 1900 || year > currentYear) {
            yearError.textContent = `Year must be between 1900 and ${currentYear}`;
            isValid = false;
        }
        if (descriptionInput.value.trim() === "") {
            descriptionError.textContent = "Description is required";
            isValid = false;
        }
        const rating = Number(ratingInput.value);
        if (ratingInput.value === "" || rating < 0 || rating > 10) {
            ratingError.textContent = "Rating must be between 0 and 10";
            isValid = false;
        }
        return isValid;
    }
    addMovieForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!validateForm()) return;
        const newMovie = {
            title:       titleInput.value.trim(),
            genre:       genreInput.value,
            year:        Number(yearInput.value),
            rating:      Number(ratingInput.value),
            description: descriptionInput.value.trim(),
            watched:     statusInput.value === "watched",
            image:       posterInput.value.trim() || "https://via.placeholder.com/300x450?text=No+Image"
        };
        await apiAddMovie(newMovie);
        window.location.href = "/movies";
    });
    const stars = document.querySelectorAll(".star-icon");
    stars.forEach((star) => {
        star.addEventListener("click", () => {
            const value = Number(star.dataset.value);
            ratingInput.value = value * 2;
            stars.forEach((s, index) => {
                if (index < value) {
                    s.classList.remove("ri-star-line");
                    s.classList.add("ri-star-fill");
                } else {
                    s.classList.remove("ri-star-fill");
                    s.classList.add("ri-star-line");
                }
            });
        });
    });
}

// Movie Details Page

if (document.getElementById("movieTitle")) {
    const movieId = Number(new URLSearchParams(window.location.search).get("id"));
    let movie = null;
    function renderDetails() {
        document.getElementById("movieImage").src           = movie.image;
        document.getElementById("movieImage").alt           = movie.title;
        document.getElementById("movieTitle").textContent   = movie.title;
        document.getElementById("movieYear").textContent    = movie.year;
        document.getElementById("movieGenre").textContent   = movie.genre;
        document.getElementById("movieRating").textContent  = `⭐ ${movie.rating}/10`;
        document.getElementById("movieDescription").textContent = movie.description;
    }
    function updateStatusUI() {
        document.getElementById("movieStatusText").textContent =
            movie.watched ? "Watched" : "Not Watched";
        document.getElementById("toggleStatusBtn").textContent =
            movie.watched ? "Mark as Not Watched" : "Mark as Watched";
    }
    apiGetMovies().then(movies => {
        movie = movies.find(m => m.id === movieId);
        if (!movie) {
            alert("Movie not found");
            window.location.href = "/movies";
            return;
        }
        renderDetails();
        updateStatusUI();
        document.getElementById("editMovieBtn").href = `/edit-movie?id=${movieId}`;
    });
    document.getElementById("toggleStatusBtn").addEventListener("click", async () => {
        await apiUpdateMovie(movieId, { watched: !movie.watched });
        movie.watched = !movie.watched;
        updateStatusUI();
    });
}

// Edit Movie Page

const editMovieForm = document.getElementById("editMovieForm");
if (editMovieForm) {
    const movieId = Number(new URLSearchParams(window.location.search).get("id"));
    let movie = null;

    const titleInput       = editMovieForm.querySelector('[name="title"]');
    const statusSelect     = editMovieForm.querySelector('[name="status"]');
    const genreSelect      = editMovieForm.querySelector('[name="genre"]');
    const posterInput      = editMovieForm.querySelector('[name="posterUrl"]');
    const yearInput        = editMovieForm.querySelector('[name="year"]');
    const descriptionInput = editMovieForm.querySelector('[name="description"]');
    const ratingInput      = editMovieForm.querySelector('[name="rating"]');
    const charCounter      = editMovieForm.querySelector(".char-counter");

    function populateForm() {
        titleInput.value       = movie.title;
        yearInput.value        = movie.year;
        posterInput.value      = movie.image;
        descriptionInput.value = movie.description || "";
        ratingInput.value      = movie.rating;
        statusSelect.value     = movie.watched ? "Watched" : "Not Watched";
        const genreOption = [...genreSelect.options].find(
            opt => opt.value.toLowerCase() === movie.genre.toLowerCase()
        );
        if (genreOption) genreOption.selected = true;
        if (charCounter) charCounter.textContent = `${descriptionInput.value.length} / 300`;
        updateStars(movie.rating);
    }

    function updateStars(rating) {
        const stars = editMovieForm.querySelectorAll(".star-icon");
        const starValue = Math.round(rating / 2);
        stars.forEach((star, index) => {
            index < starValue
                ? star.classList.add("active")
                : star.classList.remove("active");
        });
    }

    if (charCounter) {
        descriptionInput.addEventListener("input", () => {
            charCounter.textContent = `${descriptionInput.value.length} / 300`;
        });
    }

    const stars = editMovieForm.querySelectorAll(".star-icon");
    stars.forEach((star, index) => {
        star.addEventListener("click", () => {
            const value = index + 1;
            ratingInput.value = value * 2;
            stars.forEach((s, i) => {
                i < value
                    ? s.classList.add("active")
                    : s.classList.remove("active");
            });
        });
    });

    apiGetMovies().then(movies => {
        movie = movies.find(m => m.id === movieId);
        if (!movie) {
            alert("Movie not found");
            window.location.href = "/movies";
            return;
        }
        populateForm();
    });

    const successModal = document.getElementById("successModal");

    editMovieForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const updatedMovie = {
            title:       titleInput.value.trim(),
            genre:       genreSelect.value,
            year:        Number(yearInput.value),
            rating:      Number(ratingInput.value),
            description: descriptionInput.value.trim(),
            watched:     statusSelect.value === "Watched",
            image:       posterInput.value.trim() || movie.image,
        };
        await apiUpdateMovie(movieId, updatedMovie);
        successModal.classList.add("active");
    });

    document.getElementById("modalDoneBtn").addEventListener("click", () => {
        window.location.href = `/movie-details?id=${movieId}`;
    });
    document.getElementById("modalCancelBtn").addEventListener("click", () => {
        successModal.classList.remove("active");
    });
}
// Delete Movie


const deleteModal      = document.getElementById("deleteModal");
const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
const cancelDeleteBtn  = document.getElementById("cancelDeleteBtn");
const deleteBtnDetails = document.getElementById("deleteBtn");
const deleteBtnEdit    = document.getElementById("deleteBtnEdit");

function openDeleteModal()  { deleteModal.classList.add("active"); }
function closeDeleteModal() { deleteModal.classList.remove("active"); }

if (deleteBtnDetails) deleteBtnDetails.addEventListener("click", openDeleteModal);
if (deleteBtnEdit) {
    deleteBtnEdit.removeAttribute("onclick");
    deleteBtnEdit.addEventListener("click", openDeleteModal);
}
if (cancelDeleteBtn) cancelDeleteBtn.addEventListener("click", closeDeleteModal);
if (deleteModal) {
    deleteModal.addEventListener("click", (e) => {
        if (e.target === deleteModal) closeDeleteModal();
    });
}
if (confirmDeleteBtn) {
    confirmDeleteBtn.addEventListener("click", async () => {
        const movieId = Number(new URLSearchParams(window.location.search).get("id"));
        await apiDeleteMovie(movieId);
        window.location.href = "/movies";
    });
}