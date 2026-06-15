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

// Movies Page — submit filter form to server via GET
const moviesFilterForm = document.getElementById("moviesFilterForm");
const searchInput = document.getElementById("searchInput");
const genreFilter = document.getElementById("genreFilter");
const statusFilter = document.getElementById("statusFilter");
const sortFilter = document.getElementById("sortFilter");
const clearFiltersBtn = document.getElementById("clearFiltersBtn");

if (moviesFilterForm) {
    [genreFilter, statusFilter, sortFilter].forEach(el => {
        if (el) el.addEventListener("change", () => moviesFilterForm.submit());
    });

    if (searchInput) {
        let searchTimeout;
        searchInput.addEventListener("input", () => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => moviesFilterForm.submit(), 400);
        });
    }
}

if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener("click", () => {
        window.location.href = "/movies";
    });
}

// Navbar hamburger toggle (mobile/tablet)
const navbar = document.querySelector(".navbar");
const navToggle = document.querySelector(".nav-toggle");
if (navbar && navToggle) {
    navToggle.addEventListener("click", () => {
        const isOpen = navbar.classList.toggle("nav-open");
        navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
    document.addEventListener("click", (e) => {
        if (!navbar.contains(e.target)) {
            navbar.classList.remove("nav-open");
            navToggle.setAttribute("aria-expanded", "false");
        }
    });
}

// Movies sidebar accordion (mobile)
const moviesSidebar = document.querySelector(".movies-sidebar");
const sidebarToggle = document.getElementById("sidebarToggle");
if (moviesSidebar && sidebarToggle) {
    const toggleSidebar = () => {
        if (window.innerWidth > 768) return;
        const isOpen = moviesSidebar.classList.toggle("open");
        sidebarToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    };
    sidebarToggle.addEventListener("click", toggleSidebar);
    sidebarToggle.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggleSidebar();
        }
    });
    window.addEventListener("resize", () => {
        if (window.innerWidth > 768) {
            moviesSidebar.classList.remove("open");
            sidebarToggle.setAttribute("aria-expanded", "false");
        }
    });
}

// Add Movie Page — character counter & star rating UI
const addMovieForm = document.getElementById("addMovieForm");
if (addMovieForm) {
    const descriptionInput = document.getElementById("description");
    const ratingInput = document.getElementById("rating");
    const charCounter = document.getElementById("charCounter");

    if (descriptionInput && charCounter) {
        descriptionInput.addEventListener("input", () => {
            charCounter.textContent = `${descriptionInput.value.length} / 300`;
        });
    }

    const stars = addMovieForm.querySelectorAll(".star-icon");
    stars.forEach((star) => {
        star.addEventListener("click", () => {
            const value = Number(star.dataset.value);
            if (ratingInput) ratingInput.value = value * 2;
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

// Edit Movie Page — character counter, star rating & save confirmation
const editMovieForm = document.getElementById("editMovieForm");
if (editMovieForm) {
    const descriptionInput = editMovieForm.querySelector('[name="description"]');
    const ratingInput = editMovieForm.querySelector('[name="rating"]');
    const charCounter = editMovieForm.querySelector(".char-counter");
    const saveModal = document.getElementById("saveModal");
    const confirmSaveBtn = document.getElementById("confirmSaveBtn");
    const cancelSaveBtn = document.getElementById("cancelSaveBtn");
    let allowEditSubmit = false;

    if (descriptionInput && charCounter) {
        descriptionInput.addEventListener("input", () => {
            charCounter.textContent = `${descriptionInput.value.length} / 300`;
        });
    }

    const stars = editMovieForm.querySelectorAll(".star-icon");
    stars.forEach((star, index) => {
        star.addEventListener("click", () => {
            const value = index + 1;
            if (ratingInput) ratingInput.value = value * 2;
            stars.forEach((s, i) => {
                i < value
                    ? s.classList.add("active")
                    : s.classList.remove("active");
            });
        });
    });

    function openSaveModal() {
        if (saveModal) saveModal.classList.add("active");
    }
    function closeSaveModal() {
        if (saveModal) saveModal.classList.remove("active");
    }

    editMovieForm.addEventListener("submit", (e) => {
        if (!allowEditSubmit) {
            e.preventDefault();
            openSaveModal();
        }
    });

    if (confirmSaveBtn) {
        confirmSaveBtn.addEventListener("click", (e) => {
            e.preventDefault();
            closeSaveModal();
            allowEditSubmit = true;
            editMovieForm.submit();
        });
    }
    if (cancelSaveBtn) cancelSaveBtn.addEventListener("click", closeSaveModal);
    if (saveModal) {
        saveModal.addEventListener("click", (e) => {
            if (e.target === saveModal) closeSaveModal();
        });
    }
}

// Delete confirmation modal — block form until user confirms in modal
(function initDeleteModal() {
    const deleteModal = document.getElementById("deleteModal");
    const deleteMovieForm = document.getElementById("deleteMovieForm");
    const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
    const cancelDeleteBtn = document.getElementById("cancelDeleteBtn");
    const deleteBtnDetails = document.getElementById("deleteBtn");
    const deleteBtnEdit = document.getElementById("deleteBtnEdit");

    if (!deleteModal || !deleteMovieForm) return;

    let deleteConfirmed = false;

    function openDeleteModal() {
        deleteConfirmed = false;
        deleteModal.classList.add("active");
    }

    function closeDeleteModal() {
        deleteModal.classList.remove("active");
        deleteConfirmed = false;
    }

    // Intercept any accidental delete form submission — show modal instead
    deleteMovieForm.addEventListener("submit", (e) => {
        if (!deleteConfirmed) {
            e.preventDefault();
            openDeleteModal();
        }
    });

    // Trigger buttons open the modal only (never submit directly)
    [deleteBtnDetails, deleteBtnEdit].forEach((btn) => {
        if (!btn) return;
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            openDeleteModal();
        });
    });

    // "Yes, Delete" submits the hidden POST form to the backend
    if (confirmDeleteBtn) {
        confirmDeleteBtn.addEventListener("click", (e) => {
            e.preventDefault();
            deleteConfirmed = true;
            deleteMovieForm.submit();
        });
    }

    if (cancelDeleteBtn) {
        cancelDeleteBtn.addEventListener("click", closeDeleteModal);
    }

    deleteModal.addEventListener("click", (e) => {
        if (e.target === deleteModal) closeDeleteModal();
    });
})();

// Dismiss flash alerts
document.querySelectorAll(".flash-close").forEach(btn => {
    btn.addEventListener("click", () => {
        btn.closest(".flash-alert")?.remove();
    });
});
