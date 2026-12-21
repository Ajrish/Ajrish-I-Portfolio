/* ==========================================
   PORTFOLIO INTERACTIVITY — AJRISH S
   Modular Vanilla JS (Zero External Deps)
   ========================================== */

"use strict";

document.documentElement.classList.add("js-ready");

const prefersReducedMotion = Boolean(
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
);

/**
 * Create a DOM element with an optional class name and text content.
 * @param {string} tag
 * @param {string} [className]
 * @param {string} [text]
 * @returns {HTMLElement}
 */
function createEl(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

/**
 * Copy plain text using the async Clipboard API.
 * @param {string} text
 * @returns {Promise<boolean>}
 */
async function copyToClipboard(text) {
    if (!text) return false;

    if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch {
            return false;
        }
    }
    return false;
}


/* ==========================================
   MODALS (RESUME, CERTIFICATES & COVER LETTER)
   ========================================== */

const RESUME_PDF_URL = "./assets/Ajrish_S%20Resume.pdf#view=FitH";

function openModal(modal, onBeforeOpen, trigger) {
    if (!modal) return;
    if (onBeforeOpen) onBeforeOpen(trigger);
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
}

function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
}

function bindModal({ triggerSelector, modalId, closeId, onBeforeOpen }) {
    const triggers = document.querySelectorAll(triggerSelector);
    const modal = document.getElementById(modalId);
    const closeBtn = document.getElementById(closeId);
    if (!triggers.length || !modal) return;

    triggers.forEach((trigger) => {
        trigger.addEventListener("click", (e) => {
            e.preventDefault();
            openModal(modal, onBeforeOpen, trigger);
        });
    });

    if (closeBtn) {
        closeBtn.addEventListener("click", () => closeModal(modal));
    }

    modal.addEventListener("click", (e) => {
        if (e.target === modal) closeModal(modal);
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal.classList.contains("open")) {
            closeModal(modal);
        }
    });
}

function initModals() {
    const resumeFrame = document.getElementById("resume-frame");

    bindModal({
        triggerSelector: "#resume-btn, .js-resume-trigger",
        modalId: "resume-modal",
        closeId: "resume-close",
        onBeforeOpen: () => {
            if (resumeFrame && !resumeFrame.getAttribute("src")) {
                resumeFrame.setAttribute("src", RESUME_PDF_URL);
            }
        }
    });

    const CERT_GALLERIES = {
        intrainz: [
            {
                label: "1. Internship Certificate",
                src: "./assets/intrainz-internship-certificate.jpg",
                title: "InTrAinZ — Certificate of Internship (1/3)",
                download: "Ajrish_S_InTrAinZ_Internship_Certificate.jpg"
            },
            {
                label: "2. Industrial Training",
                src: "./assets/intrainz-industrial-training.jpg",
                title: "InTrAinZ — Certificate of Industrial Training (2/3)",
                download: "Ajrish_S_InTrAinZ_Industrial_Training.jpg"
            },
            {
                label: "3. Letter of Recommendation",
                src: "./assets/intrainz-lor.jpg",
                title: "InTrAinZ — Letter of Recommendation (3/3)",
                download: "Ajrish_S_InTrAinZ_LOR.jpg"
            }
        ]
    };

    const certModal = document.getElementById("certificate-modal");
    const certModalTitle = document.getElementById("certificate-modal-title");
    const certModalImg = document.getElementById("certificate-modal-img");
    const certOpenTab = document.getElementById("certificate-open-tab");
    const certDownload = document.getElementById("certificate-download");
    const certTabs = document.getElementById("certificate-tabs");
    const certNavButtons = [
        document.getElementById("cert-prev-x"),
        document.getElementById("cert-next-x"),
        document.getElementById("cert-prev-y"),
        document.getElementById("cert-next-y")
    ].filter(Boolean);

    let galleryItems = [];
    let galleryIndex = 0;

    function animateCertificateTransition(axis, step) {
        if (!certModalImg || prefersReducedMotion || typeof certModalImg.animate !== "function") {
            return;
        }
        let startTransform = "translateX(0px)";
        if (axis === "x") {
            startTransform = step >= 0 ? "translateX(56px)" : "translateX(-56px)";
        } else if (axis === "y") {
            startTransform = step >= 0 ? "translateY(-56px)" : "translateY(56px)";
        }

        certModalImg.getAnimations().forEach((anim) => anim.cancel());
        certModalImg.animate(
            [
                { opacity: 0.25, transform: `${startTransform} scale(0.97)` },
                { opacity: 1, transform: "translate(0px, 0px) scale(1)" }
            ],
            {
                duration: 320,
                easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                fill: "both"
            }
        );
    }

    function setCertificatePreview({ src, title, downloadName }, axis, step) {
        if (src && certModalImg) {
            certModalImg.src = src;
            if (title) certModalImg.alt = title;
            if (axis) animateCertificateTransition(axis, step || 1);
        }
        if (title && certModalTitle) certModalTitle.textContent = title;
        if (src && certOpenTab) certOpenTab.href = src;
        if (src && certDownload) {
            certDownload.href = src;
            if (downloadName) certDownload.setAttribute("download", downloadName);
        }
    }

    function selectGalleryIndex(nextIdx, axis, step) {
        if (!galleryItems.length) return;
        const len = galleryItems.length;
        galleryIndex = ((nextIdx % len) + len) % len;
        const item = galleryItems[galleryIndex];

        if (certTabs) {
            certTabs.querySelectorAll(".cert-tab-btn").forEach((b, idx) => {
                b.classList.toggle("active", idx === galleryIndex);
            });
        }

        setCertificatePreview(
            {
                src: item.src,
                title: item.title,
                downloadName: item.download
            },
            axis,
            step
        );
    }

    function toggleGalleryControls(visible) {
        certNavButtons.forEach((btn) => {
            btn.hidden = !visible;
        });
    }

    const prevXBtn = document.getElementById("cert-prev-x");
    const nextXBtn = document.getElementById("cert-next-x");
    const prevYBtn = document.getElementById("cert-prev-y");
    const nextYBtn = document.getElementById("cert-next-y");

    if (prevXBtn) prevXBtn.addEventListener("click", () => selectGalleryIndex(galleryIndex - 1, "x", -1));
    if (nextXBtn) nextXBtn.addEventListener("click", () => selectGalleryIndex(galleryIndex + 1, "x", 1));
    if (prevYBtn) prevYBtn.addEventListener("click", () => selectGalleryIndex(galleryIndex - 1, "y", -1));
    if (nextYBtn) nextYBtn.addEventListener("click", () => selectGalleryIndex(galleryIndex + 1, "y", 1));

    document.addEventListener("keydown", (e) => {
        if (!certModal || !certModal.classList.contains("open") || galleryItems.length <= 1) {
            return;
        }
        if (e.key === "ArrowRight") {
            e.preventDefault();
            selectGalleryIndex(galleryIndex + 1, "x", 1);
        } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            selectGalleryIndex(galleryIndex - 1, "x", -1);
        } else if (e.key === "ArrowDown") {
            e.preventDefault();
            selectGalleryIndex(galleryIndex + 1, "y", 1);
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            selectGalleryIndex(galleryIndex - 1, "y", -1);
        }
    });

    function resolveGalleryItems(trigger) {
        const galleryId = trigger.dataset.certGalleryId;
        if (galleryId && Array.isArray(CERT_GALLERIES[galleryId])) {
            return CERT_GALLERIES[galleryId];
        }
        if (trigger.dataset.certGallery) {
            try {
                const parsed = JSON.parse(trigger.dataset.certGallery.replace(/\s+/g, " "));
                if (Array.isArray(parsed)) return parsed;
            } catch {
                return null;
            }
        }
        return null;
    }

    bindModal({
        triggerSelector: "#internship-card, .js-cert-trigger",
        modalId: "certificate-modal",
        closeId: "certificate-close",
        onBeforeOpen: (trigger) => {
            if (!trigger) return;

            galleryItems = [];
            galleryIndex = 0;
            toggleGalleryControls(false);

            if (certTabs) {
                certTabs.innerHTML = "";
                certTabs.hidden = true;
            }

            const items = resolveGalleryItems(trigger);
            if (items && items.length > 0 && certTabs) {
                galleryItems = items;
                certTabs.hidden = false;
                toggleGalleryControls(items.length > 1);

                items.forEach((item, idx) => {
                    const tab = createEl(
                        "button",
                        "cert-tab-btn" + (idx === 0 ? " active" : ""),
                        item.label || `Certificate ${idx + 1}`
                    );
                    tab.type = "button";
                    tab.addEventListener("click", () => {
                        const step = idx >= galleryIndex ? 1 : -1;
                        selectGalleryIndex(idx, "x", step);
                    });
                    certTabs.appendChild(tab);
                });

                selectGalleryIndex(0);
                return;
            }

            setCertificatePreview({
                src: trigger.dataset.certSrc,
                title: trigger.dataset.certTitle,
                downloadName: trigger.dataset.certDownload
            });
        }
    });

    bindModal({
        triggerSelector: ".js-letter-trigger",
        modalId: "hiring-letter-modal",
        closeId: "letter-close"
    });

    const hiringLetterModal = document.getElementById("hiring-letter-modal");
    const copyLetterBtn = document.getElementById("copy-letter-btn");
    const hiringLetterText = document.getElementById("hiring-letter-text");
    const letterContactLink = document.getElementById("letter-contact-link");

    if (copyLetterBtn && hiringLetterText) {
        copyLetterBtn.addEventListener("click", async () => {
            const copied = await copyToClipboard(hiringLetterText.innerText.trim());
            copyLetterBtn.textContent = copied ? "Copied \u2713" : "Select & Copy";
            setTimeout(() => {
                copyLetterBtn.textContent = "Copy Letter";
            }, 1800);
        });
    }

    if (letterContactLink && hiringLetterModal) {
        letterContactLink.addEventListener("click", () => {
            closeModal(hiringLetterModal);
        });
    }
}

initModals();


/* ==========================================
   ANIMATED PROJECTS SHOWCASE (FLIP SPOTLIGHT)
   ========================================== */

const PROJECTS_DATA = [
    {
        id: "intellicook",
        title: "IntelliCook",
        badge: "Recipe AI",
        logo: "assets/intellicook-logo.png",
        logoAlt: "IntelliCook logo",
        role: "AI Meal Planner & Nutrition Tracker",
        summary:
            "AI-powered recipe recommendation and meal planning platform generating personalized recipes from available ingredients. Provides calorie-based diet plans and daily nutrition tracking to support balanced meal goals.",
        overview:
            "IntelliCook generates tailored recipes from ingredients already on hand and computes calorie-aware meal plans with daily protein and nutrition breakdowns.",
        highlights: [
            "Ingredient-aware AI recipe generation customized to dietary goals",
            "Daily calorie and macronutrient balance tracking per meal",
            "Responsive HTML/CSS/JS frontend connected to a Python backend"
        ],
        tech: ["Python", "AI", "HTML", "CSS", "JavaScript"]
    },
    {
        id: "hits-proctor",
        title: "HITS-PROCTOR",
        badge: "Computer Vision",
        logo: "assets/hits-proctor-logo.png",
        logoAlt: "HITS-PROCTOR logo",
        role: "Real-Time Exam Integrity AI",
        summary:
            "Real-time AI framework for automated online examination proctoring using computer vision. Combines candidate behavior monitoring, object detection, eye tracking, and head-pose estimation to flag suspicious activity.",
        overview:
            "An explainable computer-vision proctoring pipeline designed to safeguard online assessments through continuous multi-cue behavioral analysis.",
        highlights: [
            "Real-time YOLOv8 object detection for unauthorized devices",
            "OpenCV eye-gaze tracking and head-pose deviation monitoring",
            "Explainable AI (XAI) incident flags for transparent review"
        ],
        tech: ["Python", "YOLOv8", "OpenCV", "Computer Vision", "Explainable AI"]
    },
    {
        id: "hms",
        title: "Hospital Management System",
        badge: "Healthcare Web",
        logo: "assets/hms-logo.png",
        logoAlt: "Hospital Management System logo",
        role: "Full-Stack Clinical Operations Portal",
        summary:
            "Centralized web-based healthcare administration system streamlining patient registration, appointment scheduling, and digital medical records through an organized, easy-to-use clinical workflow.",
        overview:
            "A structured relational web portal built to digitize patient intake, doctor scheduling, and medical record retrieval across hospital departments.",
        highlights: [
            "End-to-end patient registration & centralized profile management",
            "Conflict-free doctor appointment scheduling workflow",
            "Normalized MySQL database schema powered by PHP"
        ],
        tech: ["PHP", "MySQL", "HTML", "CSS"]
    },
    {
        id: "opticraft",
        title: "OptiCraft",
        badge: "Optical Commerce",
        logo: "assets/opticals-logo.png",
        logoAlt: "OptiCraft logo",
        role: "Authentic Eyewear & Optical Storefront",
        summary:
            "Authentic optical storefront built beyond generic catalog sites—featuring face-shape frame guidance, pupil-distance sizing checks, and verified prescription lens configuration for confident online eyewear ordering.",
        overview:
            "A customer-first optical commerce platform designed to bring in-store optician trust online—combining guided prescription validation, transparent lens-coating comparisons, and appointment booking.",
        highlights: [
            "Face-shape & frame dimension matcher with clear bridge, temple, and lens-width guides",
            "Step-by-step prescription (SPH, CYL, Axis & PD) validation with transparent lens comparisons",
            "In-store eye-test appointment booking paired with fitting & order status tracking"
        ],
        tech: ["HTML5", "CSS3", "JavaScript", "PHP", "MySQL"]
    }
];

function buildTechStrip(techList) {
    const wrap = createEl("div", "project-card-tech");
    techList.forEach((tech) => {
        wrap.appendChild(createEl("span", "", tech));
    });
    return wrap;
}

function initProjectsShowcase() {
    const mount = document.getElementById("projects-root");
    if (!mount) return;

    let selectedId = null;
    let prevRects = new Map();

    const capturePositions = () => {
        const map = new Map();
        mount.querySelectorAll("[data-project-id]").forEach((el) => {
            const id = el.getAttribute("data-project-id");
            if (id) map.set(id, el.getBoundingClientRect());
        });
        prevRects = map;
    };

    const playFlipAnimation = () => {
        if (prevRects.size === 0 || prefersReducedMotion) {
            prevRects = new Map();
            return;
        }

        mount.querySelectorAll("[data-project-id]").forEach((el) => {
            const id = el.getAttribute("data-project-id");
            if (!id) return;

            const first = prevRects.get(id);
            if (!first) return;

            const last = el.getBoundingClientRect();
            const dx = first.left - last.left;
            const dy = first.top - last.top;
            const scaleX = Math.max(0.55, Math.min(1.45, first.width / Math.max(last.width, 1)));
            const scaleY = Math.max(0.55, Math.min(1.45, first.height / Math.max(last.height, 1)));

            if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(scaleX - 1) < 0.02) {
                return;
            }

            el.animate(
                [
                    {
                        transformOrigin: "top left",
                        transform: `translate(${dx}px, ${dy}px) scale(${scaleX}, ${scaleY})`,
                        opacity: 0.72
                    },
                    {
                        transformOrigin: "top left",
                        transform: "translate(0px, 0px) scale(1, 1)",
                        opacity: 1
                    }
                ],
                {
                    duration: 460,
                    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                    fill: "both"
                }
            );
        });

        prevRects = new Map();
    };

    const selectProject = (id) => {
        if (id === selectedId) return;
        capturePositions();
        selectedId = id;
        renderProjects();
        playFlipAnimation();
    };

    const renderRestCard = (project) => {
        const card = createEl("article", "project-card project-card-interactive");
        card.setAttribute("data-project-id", project.id);
        card.setAttribute("role", "button");
        card.setAttribute("tabindex", "0");
        card.setAttribute("aria-label", `Expand details for ${project.title}`);

        const top = createEl("div", "project-card-top");
        const logoBox = createEl("div", "project-logo");
        const img = document.createElement("img");
        img.src = project.logo;
        img.alt = project.logoAlt;
        logoBox.appendChild(img);
        top.appendChild(logoBox);
        top.appendChild(createEl("span", "project-badge", project.badge));

        const footer = createEl("div", "project-footer");
        footer.appendChild(createEl("span", "project-view-hint", "Explore Details \u2192"));

        card.appendChild(top);
        card.appendChild(createEl("h3", "", project.title));
        card.appendChild(createEl("p", "project-summary", project.summary));
        card.appendChild(buildTechStrip(project.tech));
        card.appendChild(footer);

        card.addEventListener("click", () => selectProject(project.id));
        card.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                selectProject(project.id);
            }
        });

        return card;
    };

    const renderSpotlightCard = (active) => {
        const spotlight = createEl("article", "project-card project-spotlight-card");
        spotlight.setAttribute("data-project-id", active.id);

        const topBar = createEl("div", "spotlight-top-bar");
        const badges = createEl("div", "spotlight-badges");
        badges.appendChild(createEl("span", "project-badge", active.badge));
        badges.appendChild(createEl("span", "spotlight-role", active.role));
        topBar.appendChild(badges);

        const closeBtn = createEl("button", "spotlight-close-btn", "\u2190 All Projects");
        closeBtn.type = "button";
        closeBtn.addEventListener("click", () => selectProject(null));
        topBar.appendChild(closeBtn);

        const heroRow = createEl("div", "spotlight-hero-row");
        const logoStage = createEl("div", "spotlight-logo-stage");
        const activeImg = document.createElement("img");
        activeImg.src = active.logo;
        activeImg.alt = active.logoAlt;
        logoStage.appendChild(activeImg);

        const intro = createEl("div", "spotlight-intro");
        intro.appendChild(createEl("h3", "", active.title));
        intro.appendChild(createEl("p", "spotlight-overview", active.overview));
        heroRow.appendChild(logoStage);
        heroRow.appendChild(intro);

        const details = createEl("div", "spotlight-details-block");
        details.appendChild(createEl("h4", "", "Key Highlights"));
        const ul = createEl("ul", "spotlight-highlights");
        active.highlights.forEach((item) => {
            ul.appendChild(createEl("li", "", item));
        });
        details.appendChild(ul);

        const bottomBar = createEl("div", "spotlight-bottom-bar");
        bottomBar.appendChild(buildTechStrip(active.tech));

        spotlight.appendChild(topBar);
        spotlight.appendChild(heroRow);
        spotlight.appendChild(details);
        spotlight.appendChild(bottomBar);

        return spotlight;
    };

    const renderMiniRail = (activeId) => {
        const rail = createEl("div", "projects-side-rail");
        rail.setAttribute("aria-label", "Other projects");
        rail.appendChild(createEl("div", "side-rail-label", "Other Projects"));

        PROJECTS_DATA.filter((p) => p.id !== activeId).forEach((project) => {
            const mini = createEl("button", "project-card project-mini-card");
            mini.type = "button";
            mini.setAttribute("data-project-id", project.id);

            const row = createEl("div", "mini-card-row");
            const miniLogo = createEl("div", "mini-card-logo");
            const img = document.createElement("img");
            img.src = project.logo;
            img.alt = project.logoAlt;
            miniLogo.appendChild(img);

            const textCol = createEl("div", "mini-card-text");
            textCol.appendChild(createEl("span", "mini-card-badge", project.badge));
            textCol.appendChild(createEl("h4", "", project.title));
            textCol.appendChild(createEl("p", "", project.tech.slice(0, 3).join(" \u00b7 ")));

            const arrow = createEl("span", "mini-card-arrow", "\u2192");
            arrow.setAttribute("aria-hidden", "true");

            row.appendChild(miniLogo);
            row.appendChild(textCol);
            row.appendChild(arrow);
            mini.appendChild(row);

            mini.addEventListener("click", () => selectProject(project.id));
            rail.appendChild(mini);
        });

        return rail;
    };

    const renderProjects = () => {
        mount.innerHTML = "";
        const active = PROJECTS_DATA.find((p) => p.id === selectedId);

        if (!active) {
            const grid = createEl("div", "projects-container projects-stage-grid");
            PROJECTS_DATA.forEach((project) => grid.appendChild(renderRestCard(project)));
            mount.appendChild(grid);
            return;
        }

        const layout = createEl("div", "projects-spotlight-layout");
        layout.appendChild(renderSpotlightCard(active));
        layout.appendChild(renderMiniRail(active.id));
        mount.appendChild(layout);
    };

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && selectedId !== null) {
            selectProject(null);
        }
    });

    renderProjects();
}

initProjectsShowcase();


/* ==========================================
   SCROLL PROGRESS, NAVBAR & MOBILE MENU
   ========================================== */

function initNavigation() {
    const scrollProgress = document.getElementById("scroll-progress");
    const navbar = document.getElementById("navbar");
    const navToggle = document.getElementById("nav-toggle");
    const navMenu = document.getElementById("nav-menu");
    const navLinks = document.querySelectorAll("#nav-menu a");
    const trackedSections = document.querySelectorAll("section[id]");

    function updateScrollUI() {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;

        if (scrollProgress) {
            const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
            scrollProgress.style.width = pct + "%";
        }

        if (navbar) {
            navbar.classList.toggle("scrolled", scrollTop > 30);
        }

        let currentId = "home";
        trackedSections.forEach((sec) => {
            if (scrollTop >= sec.offsetTop - 160) {
                currentId = sec.getAttribute("id");
            }
        });

        navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === "#" + currentId);
        });
    }

    window.addEventListener("scroll", updateScrollUI, { passive: true });
    updateScrollUI();

    if (navToggle && navMenu) {
        navToggle.addEventListener("click", () => {
            const isOpen = navMenu.classList.toggle("open");
            navToggle.classList.toggle("open", isOpen);
            navToggle.setAttribute("aria-expanded", String(isOpen));
        });

        navLinks.forEach((link) => {
            link.addEventListener("click", () => {
                navMenu.classList.remove("open");
                navToggle.classList.remove("open");
                navToggle.setAttribute("aria-expanded", "false");
            });
        });
    }
}

initNavigation();


/* ==========================================
   SCROLL REVEAL & ANIMATED STAT COUNTERS
   ========================================== */

function initScrollReveals() {
    const revealGroups = [
        ".section-title",
        ".about-text",
        ".mini-card",
        ".stat-card",
        ".skill-card",
        ".project-card",
        ".timeline-item",
        ".certificate-card",
        ".contact-wrapper"
    ];

    const revealElements = document.querySelectorAll(revealGroups.join(","));

    revealElements.forEach((el) => {
        el.classList.add("reveal");
        const parent = el.parentElement;
        if (!parent) return;

        const siblings = Array.from(parent.children).filter((child) =>
            child.matches(el.tagName.toLowerCase())
        );
        const idx = siblings.indexOf(el);
        if (idx > 0) {
            el.style.transitionDelay = Math.min(idx * 75, 280) + "ms";
        }
    });

    const allReveals = document.querySelectorAll(".reveal");

    function animateCounter(el) {
        const raw = el.textContent.trim();
        const match = raw.match(/^(\d+)(.*)$/);
        if (!match || prefersReducedMotion) return;

        const target = parseInt(match[1], 10);
        const suffix = match[2] || "";
        const duration = target > 100 ? 1100 : 800;
        const startVal = target > 100 ? Math.max(0, target - 25) : 0;
        const startTime = performance.now();

        function step(now) {
            const progress = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(startVal + (target - startVal) * eased) + suffix;
            if (progress < 1) {
                requestAnimationFrame(step);
            }
        }

        requestAnimationFrame(step);
    }

    function revealElement(el) {
        el.classList.add("visible");
        if (el.classList.contains("stat-card")) {
            const num = el.querySelector("h2");
            if (num && !num.dataset.counted) {
                num.dataset.counted = "true";
                animateCounter(num);
            }
        }
    }

    function checkRevealsInView() {
        const vh = window.innerHeight || document.documentElement.clientHeight;
        allReveals.forEach((el) => {
            if (el.classList.contains("visible")) return;
            const rect = el.getBoundingClientRect();
            if (rect.top < vh + 40 && rect.bottom > 0) {
                revealElement(el);
            }
        });
    }

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
        allReveals.forEach(revealElement);
        return;
    }

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            revealElement(entry.target);
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.05, rootMargin: "0px 0px 40px 0px" });

    allReveals.forEach((el) => revealObserver.observe(el));
    window.addEventListener("scroll", checkRevealsInView, { passive: true });
    checkRevealsInView();
}

initScrollReveals();


/* ==========================================
   HERO WORD-BY-WORD ENTRANCE & DUST MOTES
   ========================================== */

function splitWordsIntoSpans(container, wordClass, accentTag, accentClass, varName) {
    let idx = 0;
    const nodes = Array.from(container.childNodes);
    const fragment = document.createDocumentFragment();

    const appendWords = (text, isAccent) => {
        text.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
                fragment.appendChild(document.createTextNode(" "));
                return;
            }
            const span = createEl(
                "span",
                isAccent ? `${wordClass} ${accentClass}` : wordClass,
                part
            );
            span.style.setProperty(varName, String(idx++));
            fragment.appendChild(span);
        });
    };

    nodes.forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
            appendWords(node.textContent || "", false);
        } else if (node.nodeType === Node.ELEMENT_NODE) {
            const tag = node.tagName.toUpperCase();
            if (tag === "BR") {
                fragment.appendChild(document.createElement("br"));
            } else if (tag === accentTag) {
                appendWords(node.textContent || "", true);
            } else {
                fragment.appendChild(node.cloneNode(true));
            }
        }
    });

    container.innerHTML = "";
    container.appendChild(fragment);
}

function initHeroWordAnimation() {
    const hero = document.getElementById("home");
    const headline = hero ? hero.querySelector(".hero-left h1") : null;
    const bio = hero ? hero.querySelector(".hero-left .description") : null;
    if (!hero || !headline) return;

    splitWordsIntoSpans(headline, "hero-word", "EM", "is-em", "--word-i");
    if (bio) {
        splitWordsIntoSpans(bio, "bio-word", "STRONG", "is-strong", "--bio-i");
    }

    const replayAnimation = () => {
        hero.classList.remove("hero-animate");
        void hero.offsetWidth;
        hero.classList.add("hero-animate");
    };

    if (prefersReducedMotion) {
        hero.classList.add("hero-animate");
        return;
    }

    replayAnimation();

    if ("IntersectionObserver" in window) {
        let wasVisible = true;
        const heroObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting && !wasVisible) {
                    wasVisible = true;
                    replayAnimation();
                } else if (!entry.isIntersecting && entry.intersectionRatio < 0.08) {
                    wasVisible = false;
                }
            });
        }, { threshold: [0.05, 0.45] });

        heroObserver.observe(hero);
    }
}

function initHeroDust() {
    const canvas = document.getElementById("hero-dust");
    if (!canvas || prefersReducedMotion) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;

    function resize() {
        const hero = canvas.parentElement;
        width = canvas.width = hero ? hero.clientWidth : window.innerWidth;
        height = canvas.height = hero ? hero.clientHeight : window.innerHeight;
    }

    resize();
    window.addEventListener("resize", resize);

    const motes = Array.from({ length: 22 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.8 + 0.7,
        vx: (Math.random() - 0.65) * 0.25,
        vy: -(Math.random() * 0.25 + 0.08),
        alpha: Math.random() * 0.45 + 0.15,
        phase: Math.random() * Math.PI * 2
    }));

    function draw() {
        ctx.clearRect(0, 0, width, height);

        motes.forEach((m) => {
            m.x += m.vx;
            m.y += m.vy;
            m.phase += 0.015;

            if (m.y < -10) m.y = height + 10;
            if (m.x < -10) m.x = width + 10;
            if (m.x > width + 10) m.x = -10;

            const shimmer = m.alpha * (0.65 + 0.35 * Math.sin(m.phase));
            ctx.beginPath();
            ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(248, 227, 194, ${shimmer.toFixed(3)})`;
            ctx.fill();
        });

        requestAnimationFrame(draw);
    }

    requestAnimationFrame(draw);
}

initHeroWordAnimation();
initHeroDust();


/* ==========================================
   CONTACT UTILITIES (CLIPBOARD & QUICK COMPOSE)
   ========================================== */

function initContactUtilities() {
    const copyButtons = document.querySelectorAll(".copy-btn");

    copyButtons.forEach((btn) => {
        btn.addEventListener("click", async () => {
            const text = btn.getAttribute("data-copy");
            if (!text) return;

            const copied = await copyToClipboard(text);
            if (!copied) return;

            const original = btn.textContent;
            btn.textContent = "Copied \u2713";
            btn.classList.add("copied");
            setTimeout(() => {
                btn.textContent = original;
                btn.classList.remove("copied");
            }, 2000);
        });
    });

    const contactForm = document.getElementById("contact-form");
    if (!contactForm) return;

    contactForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const name = (document.getElementById("contact-name")?.value || "").trim();
        const email = (document.getElementById("contact-email")?.value || "").trim();
        const message = (document.getElementById("contact-message")?.value || "").trim();

        const subject = encodeURIComponent(
            name ? `Portfolio Inquiry from ${name}` : "Portfolio Inquiry"
        );
        const body = encodeURIComponent(
            `Hi Ajrish,\n\n${message}\n\nBest regards,\n${name || "Visitor"}${email ? `\n${email}` : ""}`
        );

        window.location.href = `mailto:ajrish.sasikumar@gmail.com?subject=${subject}&body=${body}`;
    });
}

initContactUtilities();
