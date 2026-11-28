const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");

function closeMenu() {
    if (!menuToggle || !siteNav) return;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
    siteNav.classList.remove("is-open");
    document.body.classList.remove("menu-open");
}

if (menuToggle && siteNav) {
    menuToggle.addEventListener("click", () => {
        const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
        menuToggle.setAttribute("aria-expanded", String(!isOpen));
        menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
        siteNav.classList.toggle("is-open", !isOpen);
        document.body.classList.toggle("menu-open", !isOpen);
    });

    siteNav.addEventListener("click", (event) => {
        if (event.target.closest("a")) closeMenu();
    });

    document.addEventListener("click", (event) => {
        if (document.body.classList.contains("menu-open") &&
            !siteNav.contains(event.target) &&
            !menuToggle.contains(event.target)) {
            closeMenu();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 680) closeMenu();
    });
}

document.querySelectorAll("[data-year]").forEach((year) => {
    year.textContent = String(new Date().getFullYear());
});

const projectSwiper = document.querySelector(".project-swiper");
if (projectSwiper && window.Swiper) {
    new window.Swiper(projectSwiper, {
        slidesPerView: 1.12,
        spaceBetween: 18,
        speed: 500,
        loop: false,
        navigation: {
            nextEl: ".projects-next",
            prevEl: ".projects-prev"
        },
        pagination: {
            el: ".swiper-pagination",
            clickable: true
        },
        breakpoints: {
            680: { slidesPerView: 2, spaceBetween: 20 },
            960: { slidesPerView: 2.45, spaceBetween: 24 }
        }
    });
} else if (projectSwiper) {
    console.warn("Swiper could not be loaded. Showing the featured concepts as a static grid.");
}
