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

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const projectSwiper = document.querySelector(".project-swiper");
if (projectSwiper && window.Swiper) {
    new window.Swiper(projectSwiper, {
        slidesPerView: 1.12,
        spaceBetween: 18,
        speed: prefersReducedMotion ? 0 : 500,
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

const mediaSwiperElement = document.querySelector(".media-swiper");
if (mediaSwiperElement && window.Swiper) {
    new window.Swiper(mediaSwiperElement, {
        slidesPerView: 1.08,
        spaceBetween: 14,
        speed: prefersReducedMotion ? 0 : 500,
        navigation: {
            nextEl: ".media-next",
            prevEl: ".media-prev"
        },
        pagination: {
            el: ".media-pagination",
            clickable: true
        },
        keyboard: { enabled: true },
        breakpoints: {
            680: { slidesPerView: 2, spaceBetween: 20 },
            960: { slidesPerView: 2.25, spaceBetween: 24 }
        },
        on: {
            slideChange() {
                mediaSwiperElement.querySelectorAll("video").forEach((video) => video.pause());
            }
        }
    });
}

document.querySelectorAll(".faq-item").forEach((item) => {
    item.addEventListener("toggle", () => {
        if (!item.open) return;
        document.querySelectorAll(".faq-item[open]").forEach((openItem) => {
            if (openItem !== item) openItem.open = false;
        });
    });
});

document.querySelectorAll("[data-countdown]").forEach((clock) => {
    const year = Number(new Intl.DateTimeFormat("en", {
        timeZone: "Asia/Dhaka",
        year: "numeric"
    }).format(new Date()));
    const target = new Date(`${year + 1}-01-01T00:00:00+06:00`).getTime();

    const updateCountdown = () => {
        const remaining = Math.max(0, target - Date.now());
        const values = {
            days: Math.floor(remaining / 86_400_000),
            hours: Math.floor((remaining % 86_400_000) / 3_600_000),
            minutes: Math.floor((remaining % 3_600_000) / 60_000),
            seconds: Math.floor((remaining % 60_000) / 1_000)
        };
        Object.entries(values).forEach(([unit, value]) => {
            const output = clock.querySelector(`[data-countdown-${unit}]`);
            if (output) output.textContent = String(value).padStart(unit === "days" ? 3 : 2, "0");
        });
    };

    updateCountdown();
    window.setInterval(updateCountdown, 1000);
});

document.querySelectorAll("[data-mailto-form]").forEach((form) => {
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!form.reportValidity()) return;

        const fields = Array.from(new FormData(form), ([label, value]) => `${label}: ${value}`);
        const subject = encodeURIComponent(form.dataset.subject || "Hello from the Beyins website");
        const body = encodeURIComponent(fields.join("\n\n"));
        const status = form.querySelector("[data-form-status]");
        if (status) status.textContent = "Your email app should open with the message ready for you to review and send.";
        window.location.href = `mailto:beyinsoftware@gmail.com?subject=${subject}&body=${body}`;
    });
});
