
// Theme Toggle
//تطبيق الثيم فور تحميل أي صفحة ر
if (localStorage.getItem("theme") === "light") {
    document.body.classList.add("light-mode");
}
const themeBtn = document.querySelector(".theme-btn");
const themeIcon = themeBtn?.querySelector("i");
// تحديث الايقونات
if (themeIcon) {
    const isLight = document.body.classList.contains("light-mode");
    themeIcon.classList.toggle("ri-moon-fill", !isLight);
    themeIcon.classList.toggle("ri-sun-fill", isLight);
}
// عند الضغط على الزر
if (themeBtn) {
    themeBtn.addEventListener("click", () => {
        document.body.classList.toggle("light-mode");
        const isLight = document.body.classList.contains("light-mode");
        // تغيير الأيقونة
        if (themeIcon) {
            themeIcon.classList.toggle("ri-moon-fill", !isLight);
            themeIcon.classList.toggle("ri-sun-fill", isLight);
        }
        //save
        localStorage.setItem("theme", isLight ? "light" : "dark");
    });
}
// movies ********************************************************************************************************************************************************************************************
const moviesGrid = document.getElementById("moviesGrid");
const searchInput = document.getElementById("searchInput");
const genreFilter = document.getElementById("genreFilter");
const statusFilter = document.getElementById("statusFilter");
const sortFilter = document.getElementById("sortFilter");
const moviesStatus = document.getElementById("moviesStatus");

// بيانات تجريبية 
const defaultMovies = [
    {
        id: 1,
        title: "The Dark Knight",
        genre: "action",
        year: 2008,
        rating: 9.0,
        description: "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
        watched: true,
        image: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg"
    },
    {
        id: 2,
        title: "Oppenheimer",
        genre: "drama",
        year: 2023,
        rating: 8.6,
        description: "The story of J. Robert Oppenheimer's role in the development of the atomic bomb.",
        watched: true,
        image: "https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg"
    },
    {
        id: 3,
        title: "Interstellar",
        genre: "sci-fi",
        year: 2014,
        rating: 8.7,
        description: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
        watched: false,
        image: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg"
    }
];

// تهيئة البيانات
if (!localStorage.getItem("movies")) {
    localStorage.setItem("movies", JSON.stringify(defaultMovies));
}
let movies = JSON.parse(localStorage.getItem("movies"));
// عرض الأفلام
function renderMovies(movieList = movies) {
    moviesGrid.innerHTML = "";
    if (movieList.length === 0) {
        moviesStatus.textContent = "No movies found";
        return;
    }
    const watchedCount = movieList.filter(movie => movie.watched).length;
    moviesStatus.textContent =
        `${movieList.length} movies • ${watchedCount} watched`;
    movieList.forEach(movie => {
        moviesGrid.innerHTML += `
<a href="/movie-details?id=${movie.id}"
   style="text-decoration: none; color: inherit;">
    <div class="movie-card">
        <div class="movie-poster">
            <img src="${movie.image}" alt="${movie.title}">
            <span class="movie-badge ${
                movie.watched
                    ? "badge-watched"
                    : "badge-not-watched"
            }">
                ${movie.watched
                    ? "Watched"
                    : "Not Watched"}
            </span>
        </div>
        <div class="movie-info">
            <h3 class="movie-title">
                ${movie.title}
            </h3>
            <p class="movie-meta">
                ${movie.genre} • ${movie.year}
            </p>
            <div class="movie-rating">
                <span class="rating-circle">
                    ${movie.rating}
                </span>
            </div>
        </div>
    </div>
</a>
`;
    });
}
// البحث والفلترة والترتيب
function filterMovies() {
    let filteredMovies = [...movies];
    // البحث
    const searchTerm = searchInput.value.toLowerCase();
    filteredMovies = filteredMovies.filter(movie =>
        movie.title.toLowerCase().includes(searchTerm)
    );
    // النوع
    if (genreFilter.value !== "") {

        filteredMovies = filteredMovies.filter(movie =>
            movie.genre.toLowerCase() ===
            genreFilter.value.toLowerCase()
        );
    }
    // الحالة
    if (statusFilter.value === "watched") {
        filteredMovies = filteredMovies.filter(
            movie => movie.watched
        );
    } else if (statusFilter.value === "not-watched") {

        filteredMovies = filteredMovies.filter(
            movie => !movie.watched
        );
    }
    // الترتيب
    if (sortFilter.value === "newest") {
        filteredMovies.sort(
            (a, b) => b.year - a.year
        );
    } else if (sortFilter.value === "oldest") {
        filteredMovies.sort(
            (a, b) => a.year - b.year
        );
    }
    renderMovies(filteredMovies);
}
// الأحداث
if (searchInput) {
    searchInput.addEventListener("input", filterMovies);
}
if (genreFilter) {
    genreFilter.addEventListener("change", filterMovies);
}
if (statusFilter) {
    statusFilter.addEventListener("change", filterMovies);
}
if (sortFilter) {
    sortFilter.addEventListener("change", filterMovies);
}
// التشغيل الأول
if (moviesGrid) {
    renderMovies();
}
// add-movie *********************************************************************************************************************************************
const addMovieForm = document.getElementById("addMovieForm");
if (addMovieForm) {
    // الحقول
    const titleInput = document.getElementById("title");
    const statusInput = document.getElementById("status");
    const genreInput = document.getElementById("genre");
    const posterInput = document.getElementById("posterUrl");
    const yearInput = document.getElementById("year");
    const descriptionInput = document.getElementById("description");
    const ratingInput = document.getElementById("rating");
    // رسائل الأخطاء
    const titleError = document.getElementById("titleError");
    const genreError = document.getElementById("genreError");
    const yearError = document.getElementById("yearError");
    const descriptionError = document.getElementById("descriptionError");
    const ratingError = document.getElementById("ratingError");
    // عداد الأحرف
    const charCounter = document.getElementById("charCounter");
    /* Character Counter*/
    descriptionInput.addEventListener("input", () => {
        const count = descriptionInput.value.length;
        charCounter.textContent = `${count} / 300`;
    });
    /*  Validation Functions */
    function clearErrors() {
        titleError.textContent = "";
        genreError.textContent = "";
        yearError.textContent = "";
        descriptionError.textContent = "";
        ratingError.textContent = "";
    }
    function validateForm() {
        clearErrors();
        let isValid = true;
        // Title
        if (titleInput.value.trim() === "") {
            titleError.textContent = "Title is required";
            isValid = false;
        }
        // Genre
        if (genreInput.value === "") {
            genreError.textContent = "Please select a genre";
            isValid = false;
        }
        // Year
        const year = Number(yearInput.value);
        const currentYear = new Date().getFullYear();
        if (
            yearInput.value === "" ||
            year < 1900 ||
            year > currentYear
        ) {
            yearError.textContent =
                `Year must be between 1900 and ${currentYear}`;
            isValid = false;
        }
        // Description
        if (descriptionInput.value.trim() === "") {
            descriptionError.textContent =
                "Description is required";
            isValid = false;
        }
        // Rating
        const rating = Number(ratingInput.value);
        if (
            ratingInput.value === "" ||
            rating < 0 ||
            rating > 10
        ) {
            ratingError.textContent =
                "Rating must be between 0 and 10";
            isValid = false;
        }
        return isValid;
    }
    //Add Movie **********************************************************************************************************
    addMovieForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!validateForm()) return;
        // جلب الأفلام الحالية
        let movies = JSON.parse(
            localStorage.getItem("movies")
        ) || [];
        // إنشاء الفيلم الجديد
        const newMovie = {
            id: Date.now(),
            title: titleInput.value.trim(),
            genre: genreInput.value,
            year: Number(yearInput.value),
            rating: Number(ratingInput.value),
            description:
                descriptionInput.value.trim(),
            watched:
                statusInput.value === "watched",
            image:
                posterInput.value.trim() ||
                "https://via.placeholder.com/300x450?text=No+Image"
        };
        // إضافة الفيلم
        movies.push(newMovie);
        // حفظ LocalStorage
        localStorage.setItem(
            "movies",
            JSON.stringify(movies)
        );
        alert("Movie added successfully!");
        // إعادة التوجيه
        window.location.href = "/movies";
    });
    /*  Star Rating  */
    const stars = document.querySelectorAll(".star-icon");
    stars.forEach((star) => {
        star.addEventListener("click", () => {
            const value = Number(
                star.dataset.value
            );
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
// اعادة تعيين زر الفلترة 
const clearFiltersBtn = document.getElementById("clearFiltersBtn");
if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener("click", () => {
        // إعادة تعيين البحث
        searchInput.value = "";
        // إعادة تعيين الفلاتر
        genreFilter.value = "";
        statusFilter.value = "";
        // إعادة الترتيب للوضع الافتراضي
        sortFilter.value = "newest";
        // إعادة عرض جميع الأفلام
        renderMovies(movies);
    });
}
// movie-details ****************************************************************************************
function getMovies() {
    return JSON.parse(localStorage.getItem("movies")) || [];
}
function saveMovies(movies) {
    localStorage.setItem("movies", JSON.stringify(movies));
}
if (document.getElementById("movieTitle")) {
    const movieId = Number(
        new URLSearchParams(window.location.search).get("id")
    );
    let movies = getMovies();
    let movie = movies.find(m => m.id === movieId);
    if (!movie) {
        alert("Movie not found");
       window.location.href = "/movies";
    }
    function renderDetails() {
        document.getElementById("movieImage").src = movie.image;
        document.getElementById("movieImage").alt = movie.title;
        document.getElementById("movieTitle").textContent = movie.title;
        document.getElementById("movieYear").textContent = movie.year;
        document.getElementById("movieGenre").textContent = movie.genre;
        document.getElementById("movieRating").textContent = `⭐ ${movie.rating}/10`;
        document.getElementById("movieDescription").textContent = movie.description;
    }
    function updateStatusUI() {
        document.getElementById("movieStatusText").textContent =
            movie.watched ? "Watched" : "Not Watched";
        document.getElementById("toggleStatusBtn").textContent =
            movie.watched ? "Mark as Not Watched" : "Mark as Watched";
    }
    renderDetails();
    updateStatusUI();
    document.getElementById("editMovieBtn").href = `/edit-movie?id=${movieId}`;
    // toggle status
    document.getElementById("toggleStatusBtn").addEventListener("click", () => {
        movies = movies.map(m =>
            m.id === movieId ? { ...m, watched: !m.watched } : m
        );
        saveMovies(movies);
        movie = movies.find(m => m.id === movieId);
        updateStatusUI();
    });
}
// EDIT MOVIE PAGE **************************************************************************
const editMovieForm = document.getElementById("editMovieForm");
if (editMovieForm) {
    // --- Get the ID from the URL ---
    const movieId = Number(
        new URLSearchParams(window.location.search).get("id")
    );
    let movies = getMovies();
    const movie = movies.find(m => m.id === movieId);
    // إذا الفيلم غير موجود → ارجع للقائمة
    if (!movie) {
        alert("Movie not found");
        window.location.href = "/movies";
    }
    // --- مرجع الحقول عبر name ---
    const titleInput       = editMovieForm.querySelector('[name="title"]');
    const statusSelect     = editMovieForm.querySelector('[name="status"]');
    const genreSelect      = editMovieForm.querySelector('[name="genre"]');
    const posterInput      = editMovieForm.querySelector('[name="posterUrl"]');
    const yearInput        = editMovieForm.querySelector('[name="year"]');
    const descriptionInput = editMovieForm.querySelector('[name="description"]');
    const ratingInput      = editMovieForm.querySelector('[name="rating"]');
    const charCounter      = editMovieForm.querySelector(".char-counter");
    const flashMessage     = document.querySelector(".flash-message");
    // --- ملء الفورم ببيانات الفيلم ---
    function populateForm() {
        titleInput.value       = movie.title;
        yearInput.value        = movie.year;
        posterInput.value      = movie.image;
        descriptionInput.value = movie.description || "";
        ratingInput.value      = movie.rating;
        // Status
        statusSelect.value = movie.watched ? "Watched" : "Not Watched";
        // Genre — مطابقة غير حساسة لحالة الأحرف
        const genreOption = [...genreSelect.options].find(
            opt => opt.value.toLowerCase() === movie.genre.toLowerCase()
        );
        if (genreOption) genreOption.selected = true;
        // عداد الأحرف
        if (charCounter) {
            charCounter.textContent =
                `${descriptionInput.value.length} / 300`;
        }
        // stars
        updateStars(movie.rating);
    }
    // --- update stars---
    function updateStars(rating) {
        const stars     = editMovieForm.querySelectorAll(".star-icon");
        const starValue = Math.round(rating / 2); // 0-10 → 0-5
        stars.forEach((star, index) => {
            if (index < starValue) {
                star.classList.add("active");
            } else {
                star.classList.remove("active");
            }
        });
    }
    // --- عداد الأحرف ---
    if (charCounter) {
        descriptionInput.addEventListener("input", () => {
            charCounter.textContent =
                `${descriptionInput.value.length} / 300`;
        });
    }
    // --- Interactive Stars ---
    const stars = editMovieForm.querySelectorAll(".star-icon");
    stars.forEach((star, index) => {
        star.addEventListener("click", () => {
            const value = index + 1;         // 1-5
            ratingInput.value = value * 2;   // → 2-10
            stars.forEach((s, i) => {
                i < value
                    ? s.classList.add("active")
                    : s.classList.remove("active");
            });
        });
    });
    // --- إخفاء الـ flash عند التحميل ---
    if (flashMessage) {
        flashMessage.style.display = "none";
    }
   // --- حفظ التعديلات ---
    const successModal = document.getElementById("successModal");
    editMovieForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const updatedMovie = {
            ...movie,
            title:       titleInput.value.trim(),
            genre:       genreSelect.value,
            year:        Number(yearInput.value),
            rating:      Number(ratingInput.value),
            description: descriptionInput.value.trim(),
            watched:     statusSelect.value === "Watched",
            image:       posterInput.value.trim() || movie.image,
        };
        saveMovies(movies.map(m =>
            m.id === movieId ? updatedMovie : m
        ));
        successModal.classList.add("active");
    });
    // أزرار الـ modal — خارج الـ submit
    document.getElementById("modalDoneBtn").addEventListener("click", () => {
        window.location.href = `/movie-details?id=${movieId}`;
    });
    document.getElementById("modalCancelBtn").addEventListener("click", () => {
        successModal.classList.remove("active");
    });
    // --- تشغيل ملء الفورم ---
    populateForm();
}
// DELETE MOVIE — movie-details & movie-edit (button)
const deleteModal = document.getElementById("deleteModal");
const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
const cancelDeleteBtn = document.getElementById("cancelDeleteBtn");
// زر الحذف في movie-details
const deleteBtnDetails = document.getElementById("deleteBtn");
// زر الحذف في movie-edit (داخل onclick)
const deleteBtnEdit = document.getElementById("deleteBtnEdit");
// دالة فتح الـ modal
function openDeleteModal() {
    deleteModal.classList.add("active");
}
// دالة إغلاق الـ modal
function closeDeleteModal() {
    deleteModal.classList.remove("active");
}
// ربط زر الحذف في movie-details
if (deleteBtnDetails) {
    deleteBtnDetails.addEventListener("click", openDeleteModal);
}
if (deleteBtnEdit) {
    deleteBtnEdit.removeAttribute("onclick");
    deleteBtnEdit.addEventListener("click", openDeleteModal);
}
if (cancelDeleteBtn) {
    cancelDeleteBtn.addEventListener("click", closeDeleteModal);
}
if (deleteModal) {
    deleteModal.addEventListener("click", (e) => {
        if (e.target === deleteModal) closeDeleteModal();
    });
}
// تنفيذ الحذف
if (confirmDeleteBtn) {
    confirmDeleteBtn.addEventListener("click", () => {
        // Get the ID from the URL
        const movieId = Number(
            new URLSearchParams(window.location.search).get("id")
        );
        let movies = getMovies();
        // delete
        const updatedMovies = movies.filter(m => m.id !== movieId);
        saveMovies(updatedMovies);
        // الانتقال لقائمة الأفلام
        window.location.href = "/movies";
    });
}