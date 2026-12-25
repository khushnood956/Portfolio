// ==========================================================================
// CORE PORTFOLIO ENGINE (scripts/main.js)
// ==========================================================================

// Initialize theme early to avoid style flash
(function() {
    const savedTheme = localStorage.getItem('portfolio-theme') || 'light';
    if (savedTheme === 'dark') {
        document.documentElement.classList.add('dark-theme');
        document.addEventListener('DOMContentLoaded', () => {
            document.body.classList.add('dark-theme');
        });
    } else {
        document.documentElement.classList.remove('dark-theme');
        document.addEventListener('DOMContentLoaded', () => {
            document.body.classList.remove('dark-theme');
        });
    }
})();

document.addEventListener('DOMContentLoaded', () => {
    // State Manager
    const state = {
        projects: [],
        activeProject: null,
        activeImageIndex: 0,
        activeCategory: 'All',
        isNavOpen: false
    };

    // DOM Elements Cache
    const el = {
        projectsGrid: document.getElementById('projectsGrid'),
        filterButtons: document.querySelectorAll('.filter-btn'),
        drawer: document.getElementById('projectDrawer'),
        drawerBackdrop: document.getElementById('drawerBackdrop'),
        drawerClose: document.getElementById('drawerClose'),
        // API Explorer (Hero)
        routeBtns: document.querySelectorAll('.route-btn'),
        explorerUrl: document.getElementById('explorerUrl'),
        explorerResponse: document.getElementById('explorerResponse'),
        traceDbStep: document.getElementById('traceDbStep'),
        // Contact Form
        contactForm: document.getElementById('contactForm'),
        contactName: document.getElementById('contactName'),
        contactEmail: document.getElementById('contactEmail'),
        contactMessage: document.getElementById('contactMessage'),
        payloadPreview: document.getElementById('payloadPreview'),
        apiResponsePanel: document.getElementById('apiResponsePanel'),
        apiResponseText: document.getElementById('apiResponseText'),
        apiResponseStatus: document.getElementById('apiResponseStatus'),
        apiResponseTime: document.getElementById('apiResponseTime'),
        // ERD Selector
        techSelectBtns: document.querySelectorAll('.tech-select-btn'),
        erdTables: document.querySelectorAll('.erd-table'),
        expertiseTitle: document.getElementById('expertiseTitle'),
        expertiseDesc: document.getElementById('expertiseDesc'),
        expertiseTags: document.getElementById('expertiseTags'),
        // Navigation
        navbar: document.querySelector('.navbar'),
        mobileToggle: document.getElementById('mobileToggle'),
        navMenu: document.getElementById('navMenu'),
        navLinks: document.querySelectorAll('.nav-link')
    };

    // ==========================================================================
    // INITIALIZATION & DATA LOADING
    // ==========================================================================
    async function init() {
        setupThemeToggle();
        await loadProjectsData();
        setupNavigation();
        setupProjectFilters();
        setupProjectDrawer();
        setupApiExplorer();
        setupContactForm();
        setupErdInteractivity();
        setupKeyboardShortcuts();
    }

    async function loadProjectsData() {
        // First check localStorage for live preview of local CMS edits
        const cachedProjects = localStorage.getItem('khushnood_portfolio_projects');
        let useCache = false;
        if (cachedProjects) {
            try {
                const parsed = JSON.parse(cachedProjects);
                // Self-healing: if cache doesn't have WHATSAPP SPAM DETECTOR (id: 9), EduConsultant (id: 14), EduLatics (id: 15), or uses old image paths, discard it
                const hasWsd = parsed.some(p => p.id === 9);
                const hasNewProj = parsed.some(p => p.id === 14) && parsed.some(p => p.id === 15);
                const hasNewScreenshots = parsed.some(p => p.id === 14 && p.image && p.image.includes('ecp1.png')) &&
                                          parsed.some(p => p.id === 15 && p.image && p.image.includes('sms1.png'));
                const hasUpdatedPaths = parsed.every(p => 
                    (!p.image || p.image.startsWith('project_images/')) && 
                    (!p.images || p.images.every(img => img.startsWith('project_images/')))
                );
                if (hasWsd && hasNewProj && hasUpdatedPaths && hasNewScreenshots) {
                    state.projects = parsed;
                    console.log('✅ Projects loaded from local CMS cache.');
                    useCache = true;
                } else {
                    console.log('⚠️ Local cache is outdated. Clearing local cache to load fresh database files.');
                    localStorage.removeItem('khushnood_portfolio_projects');
                }
            } catch (e) {
                localStorage.removeItem('khushnood_portfolio_projects');
            }
        }

        if (useCache) {
            renderProjects();
            return;
        }

        try {
            // Attempt to fetch central JSON data
            const response = await fetch('data/projects.json');
            if (!response.ok) throw new Error('Network response not OK');
            state.projects = await response.json();
            console.log('✅ Projects loaded via JSON fetch.');
        } catch (error) {
            console.warn('⚠️ JSON fetch failed (likely local file:// CORS). Falling back to window.projectsData.');
            if (window.projectsData) {
                state.projects = window.projectsData;
                console.log('✅ Projects loaded from fallback local JS script.');
            } else {
                console.error('❌ No fallback project data found.');
                state.projects = [];
            }
        }
        
        // Render projects grid
        renderProjects();
    }

    function setupThemeToggle() {
        const themeBtn = document.getElementById('themeToggleBtn');
        if (!themeBtn) return;
        
        const sunIcon = themeBtn.querySelector('.sun-icon');
        const moonIcon = themeBtn.querySelector('.moon-icon');
        
        function updateIcons(theme) {
            if (theme === 'dark') {
                if (sunIcon) sunIcon.style.display = 'block';
                if (moonIcon) moonIcon.style.display = 'none';
            } else {
                if (sunIcon) sunIcon.style.display = 'none';
                if (moonIcon) moonIcon.style.display = 'block';
            }
        }
        
        // Initial icon state
        const currentTheme = localStorage.getItem('portfolio-theme') || 'light';
        updateIcons(currentTheme);
        
        themeBtn.addEventListener('click', () => {
            const isDark = document.body.classList.toggle('dark-theme');
            document.documentElement.classList.toggle('dark-theme', isDark);
            const newTheme = isDark ? 'dark' : 'light';
            localStorage.setItem('portfolio-theme', newTheme);
            updateIcons(newTheme);
        });
    }

    function setupNavigation() {
        // Sticky header styling on scroll
        window.addEventListener('scroll', () => {
            if (window.scrollY > 40) {
                el.navbar.classList.add('scrolled');
            } else {
                el.navbar.classList.remove('scrolled');
            }
            highlightActiveLink();
        });

        // Mobile Nav Drawer Toggle
        if (el.mobileToggle && el.navMenu) {
            el.mobileToggle.addEventListener('click', () => {
                state.isNavOpen = !state.isNavOpen;
                el.mobileToggle.classList.toggle('active', state.isNavOpen);
                el.navMenu.classList.toggle('active', state.isNavOpen);
            });
        }

        // Close Mobile Menu on Click
        el.navLinks.forEach(link => {
            link.addEventListener('click', () => {
                if (state.isNavOpen) {
                    state.isNavOpen = false;
                    el.mobileToggle.classList.remove('active');
                    el.navMenu.classList.remove('active');
                }
            });
        });
    }

    function highlightActiveLink() {
        const sections = document.querySelectorAll('section[id]');
        let currentSectionId = '';

        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            const sectionHeight = section.offsetHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        el.navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    }

    // ==========================================================================
    // PROJECTS RENDER & FILTERING
    // ==========================================================================
    function setupProjectFilters() {
        el.filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                el.filterButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.activeCategory = btn.getAttribute('data-filter');
                renderProjects();
            });
        });
    }

    function renderProjects() {
        if (!el.projectsGrid) return;

        const isCatalogPage = document.querySelector('.catalog-header') !== null;

        // Filter projects by category first
        let filtered = state.projects.filter(project => {
            if (state.activeCategory === 'All') return true;
            if (state.activeCategory === 'Backend' && 
                (project.category === 'Backend Core' || project.category === 'Systems Engineering')) return true;
            if (state.activeCategory === 'Databases' && project.category === 'Databases') return true;
            if (state.activeCategory === 'Programming' && project.category === 'Programming Core') return true;
            return false;
        });

        // If on the homepage, filter to only show featured projects, and limit to 6 projects
        if (!isCatalogPage) {
            filtered = filtered.filter(project => project.featured);
            // Limit to 6 projects for the homepage "pagination" view
            filtered = filtered.slice(0, 6);
        }

        if (filtered.length === 0) {
            el.projectsGrid.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-muted); font-family: var(--font-mono);">
                    [INFO] No systems found matching filter.
                </div>
            `;
            return;
        }

        el.projectsGrid.innerHTML = filtered.map(p => {
            const projectImages = (p.images && p.images.length > 0) ? p.images : [p.image || 'project_images/pic.png'];
            return `
                <div class="project-card" data-id="${p.id}">
                    <div class="project-card-image">
                        <div class="project-card-slides" id="slides-${p.id}" data-active-idx="0">
                            ${projectImages.map(img => `
                                <img src="${img}" alt="${p.title}" loading="lazy" onerror="this.src='project_images/pic.png'">
                            `).join('')}
                        </div>
                        ${projectImages.length > 1 ? `
                            <button class="project-card-nav-btn prev" data-target="${p.id}" aria-label="Previous image">&lsaquo;</button>
                            <button class="project-card-nav-btn next" data-target="${p.id}" aria-label="Next image">&rsaquo;</button>
                            <div class="project-card-dots" id="dots-${p.id}">
                                ${projectImages.map((_, idx) => `
                                    <span class="project-card-dot ${idx === 0 ? 'active' : ''}" data-target="${p.id}" data-idx="${idx}"></span>
                                `).join('')}
                            </div>
                        ` : ''}
                        <span class="project-card-category badge badge-accent">${p.category}</span>
                    </div>
                    <div class="project-card-info">
                        <h3 class="project-card-title">${p.title}</h3>
                        <p class="project-card-tagline">${p.tagline}</p>
                        <div class="project-card-tags">
                            ${p.techStack.slice(0, 3).map(t => `<span class="project-card-tag">${t}</span>`).join('')}
                            ${p.techStack.length > 3 ? `<span class="project-card-tag">+${p.techStack.length - 3}</span>` : ''}
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        // Attach click listeners to cards
        document.querySelectorAll('.project-card').forEach(card => {
            card.addEventListener('click', () => {
                const id = parseInt(card.getAttribute('data-id'));
                const project = state.projects.find(p => p.id === id);
                if (project) openProjectDetail(project);
            });
        });

        // Attach click listeners to card navigation buttons and dots
        document.querySelectorAll('.project-card-nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation(); // Prevent opening the detail drawer
                const projectId = parseInt(btn.getAttribute('data-target'));
                const project = state.projects.find(p => p.id === projectId);
                if (!project) return;
                const images = (project.images && project.images.length > 0) ? project.images : [project.image];
                if (images.length <= 1) return;

                const slidesContainer = document.getElementById(`slides-${projectId}`);
                if (!slidesContainer) return;
                let activeIdx = parseInt(slidesContainer.getAttribute('data-active-idx')) || 0;

                if (btn.classList.contains('prev')) {
                    activeIdx = (activeIdx - 1 + images.length) % images.length;
                } else {
                    activeIdx = (activeIdx + 1) % images.length;
                }

                updateCardSlide(projectId, activeIdx);
            });
        });

        document.querySelectorAll('.project-card-dot').forEach(dot => {
            dot.addEventListener('click', (e) => {
                e.stopPropagation(); // Prevent opening the detail drawer
                const projectId = parseInt(dot.getAttribute('data-target'));
                const activeIdx = parseInt(dot.getAttribute('data-idx'));
                updateCardSlide(projectId, activeIdx);
            });
        });
    }

    function updateCardSlide(projectId, index) {
        const slidesContainer = document.getElementById(`slides-${projectId}`);
        if (!slidesContainer) return;
        
        slidesContainer.setAttribute('data-active-idx', index);
        slidesContainer.style.transform = `translateX(-${index * 100}%)`;

        const dotsContainer = document.getElementById(`dots-${projectId}`);
        if (dotsContainer) {
            const dots = dotsContainer.querySelectorAll('.project-card-dot');
            dots.forEach((dot, idx) => {
                dot.classList.toggle('active', idx === index);
            });
        }
    }

    // ==========================================================================
    // CASE STUDY SLIDEOUT DRAWER
    // ==========================================================================
    // ==========================================================================
    // CASE STUDY SLIDEOUT DRAWER
    // ==========================================================================
    function setupProjectDrawer() {
        el.drawerClose.addEventListener('click', closeProjectDrawer);
        el.drawerBackdrop.addEventListener('click', closeProjectDrawer);
        
        // Escape key to close, Arrow keys to navigate screenshots
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeProjectDrawer();
            } else if (state.activeProject) {
                const images = state.activeProject.images || [state.activeProject.image];
                if (images.length <= 1) return;
                
                if (e.key === 'ArrowLeft') {
                    let newIdx = state.activeImageIndex - 1;
                    if (newIdx < 0) newIdx = images.length - 1;
                    goToSlide(newIdx);
                } else if (e.key === 'ArrowRight') {
                    let newIdx = state.activeImageIndex + 1;
                    if (newIdx >= images.length) newIdx = 0;
                    goToSlide(newIdx);
                }
            }
        });

        // Prev/Next slide navigation button event handlers
        const prevBtn = document.getElementById('drPrevBtn');
        const nextBtn = document.getElementById('drNextBtn');
        
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (!state.activeProject) return;
                const images = state.activeProject.images || [state.activeProject.image];
                let newIdx = state.activeImageIndex - 1;
                if (newIdx < 0) newIdx = images.length - 1;
                goToSlide(newIdx);
            });
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                if (!state.activeProject) return;
                const images = state.activeProject.images || [state.activeProject.image];
                let newIdx = state.activeImageIndex + 1;
                if (newIdx >= images.length) newIdx = 0;
                goToSlide(newIdx);
            });
        }
    }

    function openProjectDetail(project) {
        state.activeProject = project;
        state.activeImageIndex = 0;

        // Populate Drawer Details
        document.getElementById('drCategory').textContent = project.category;
        document.getElementById('drTitle').textContent = project.title;
        document.getElementById('drOverview').innerHTML = formatTextContent(project.description);
        document.getElementById('drProblem').innerHTML = formatTextContent(project.problem || "No description provided.");
        document.getElementById('drArchitecture').innerHTML = formatTextContent(project.architecture || "In-memory structures built with SOLID principles.");
        document.getElementById('drChallenges').innerHTML = formatTextContent(project.challenges || "No challenge details provided.");
        document.getElementById('drLearnings').innerHTML = formatTextContent(project.learnings || "No learning outcomes logged.");
        
        const drFuture = document.getElementById('drFuture');
        if (drFuture) {
            drFuture.innerHTML = formatTextContent(project.futureImprovements || "No future upgrades planned.");
        }
        
        // Render tech tags
        const techContainer = document.getElementById('drTech');
        techContainer.innerHTML = project.techStack.map(t => `<span class="expertise-tag">${t}</span>`).join('');

        // Link buttons
        const githubBtn = document.getElementById('drGithub');
        if (project.github && project.github !== '#') {
            githubBtn.href = project.github;
            githubBtn.style.display = 'inline-flex';
        } else {
            githubBtn.style.display = 'none';
        }

        const liveBtn = document.getElementById('drLive');
        if (liveBtn) {
            if (project.live && project.live !== '#' && project.live !== '') {
                liveBtn.href = project.live;
                liveBtn.style.display = 'inline-flex';
            } else {
                liveBtn.style.display = 'none';
            }
        }

        // Render Slideshow
        renderSlideshow(project.images || [project.image]);

        // Show Drawer
        el.drawerBackdrop.classList.add('open');
        el.drawer.classList.add('open');
        document.body.style.overflow = 'hidden'; // Lock background scroll
    }

    function formatTextContent(text) {
        if (!text) return '';
        return text.split('\n\n').map(para => {
            let formatted = para.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
            if (formatted.trim().startsWith('- ') || formatted.trim().startsWith('* ')) {
                const items = formatted.split(/\n[-*] /).filter(item => item.trim() !== '');
                return `<ul class="drawer-list" style="margin-left: 1.5rem; margin-bottom: 1rem; list-style-type: disc;">${items.map(item => `<li>${item.trim().replace(/^[-*]\s*/, '')}</li>`).join('')}</ul>`;
            }
            return `<p style="margin-bottom: 1rem; line-height: 1.6;">${formatted.replace(/\n/g, '<br>')}</p>`;
        }).join('');
    }

    function closeProjectDrawer() {
        el.drawerBackdrop.classList.remove('open');
        el.drawer.classList.remove('open');
        document.body.style.overflow = '';
        state.activeProject = null;
    }

    function renderSlideshow(images) {
        const slidesContainer = document.getElementById('drSlides');
        const thumbsContainer = document.getElementById('drThumbs');
        const prevBtn = document.getElementById('drPrevBtn');
        const nextBtn = document.getElementById('drNextBtn');

        if (!slidesContainer) return;

        // Render images
        slidesContainer.innerHTML = images.map((img, idx) => `
            <img class="drawer-slide-img" src="${img}" alt="Screenshot" ${idx === 0 ? '' : 'loading="lazy"'} onerror="this.src='project_images/pic.png'" style="cursor: pointer;">
        `).join('');

        // Render thumbnails
        if (thumbsContainer) {
            if (images.length <= 1) {
                thumbsContainer.style.display = 'none';
                thumbsContainer.innerHTML = '';
            } else {
                thumbsContainer.style.display = 'flex';
                thumbsContainer.innerHTML = images.map((img, idx) => `
                    <img class="gallery-thumb ${idx === 0 ? 'active' : ''}" src="${img}" alt="Thumbnail" data-idx="${idx}" onerror="this.src='project_images/pic.png'">
                `).join('');

                // Attach click listeners to thumbnails
                thumbsContainer.querySelectorAll('.gallery-thumb').forEach(thumb => {
                    thumb.addEventListener('click', () => {
                        const idx = parseInt(thumb.getAttribute('data-idx'));
                        goToSlide(idx);
                    });
                });
            }
        }

        if (images.length <= 1) {
            if (prevBtn) prevBtn.style.display = 'none';
            if (nextBtn) nextBtn.style.display = 'none';
            slidesContainer.style.transform = 'translateX(0)';
            return;
        }

        // Show navigation buttons if multiple images
        if (prevBtn) prevBtn.style.display = 'flex';
        if (nextBtn) nextBtn.style.display = 'flex';

        // Allow clicking on the image to advance to the next slide
        slidesContainer.onclick = () => {
            if (!state.activeProject) return;
            const imgs = state.activeProject.images || [state.activeProject.image];
            if (imgs.length <= 1) return;
            let newIdx = state.activeImageIndex + 1;
            if (newIdx >= imgs.length) newIdx = 0;
            goToSlide(newIdx);
        };

        // Set initial slide
        goToSlide(0);
    }

    function goToSlide(index) {
        state.activeImageIndex = index;
        const slidesContainer = document.getElementById('drSlides');
        const thumbs = document.querySelectorAll('.gallery-thumb');
        
        if (slidesContainer) {
            slidesContainer.style.transform = `translateX(-${index * 100}%)`;
        }

        thumbs.forEach((thumb, idx) => {
            const isActive = idx === index;
            thumb.classList.toggle('active', isActive);
            if (isActive) {
                thumb.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
            }
        });
    }

    // ==========================================================================
    // INTERACTIVE API EXPLORER (HERO)
    // ==========================================================================
    const explorerData = {
        profile: {
            url: "https://api.khushnood.dev/v1/profile",
            db: "PostgreSQL",
            json: {
                "name": "Khushnood Ahmad",
                "role": "Systems & Backend Developer",
                "focus": [
                    "Python & FastAPI",
                    "PostgreSQL & async SQLAlchemy",
                    "Secure API Architectures"
                ]
            }
        },
        skills: {
            url: "https://api.khushnood.dev/v1/skills",
            db: "PostgreSQL",
            json: {
                "primary_stack": ["Python", "FastAPI", "PostgreSQL", "SQLAlchemy", "Pydantic", "REST APIs"],
                "security_and_testing": ["JWT", "RBAC", "pytest", "Ruff", "mypy"],
                "secondary_experience": ["Java", "Spring Boot", "C++", "Kotlin", "PHP/Laravel", "JavaScript"],
                "databases": ["PostgreSQL", "MySQL", "Oracle DB", "Redis"]
            }
        },
        philosophy: {
            url: "https://api.khushnood.dev/v1/philosophy",
            db: "Redis",
            json: {
                "cleanCode": "Write readable code for humans, optimized for async execution.",
                "securityFirst": "Auth/RBAC must act as the absolute source of truth at the repository level.",
                "solid": "Decoupled Repository-Service-Router layers isolate business logic cleanly."
            }
        }
    };

    function setupApiExplorer() {
        if (!el.routeBtns.length) return;

        el.routeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const route = btn.getAttribute('data-route');
                const data = explorerData[route];
                if (!data) return;

                // Toggle active buttons
                el.routeBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                // Update URL
                if (el.explorerUrl) {
                    el.explorerUrl.textContent = data.url;
                }

                // Update DB step indicator
                if (el.traceDbStep) {
                    el.traceDbStep.textContent = data.db;
                }

                // Update Response with animation
                if (el.explorerResponse) {
                    el.explorerResponse.style.opacity = 0;
                    setTimeout(() => {
                        el.explorerResponse.textContent = JSON.stringify(data.json, null, 2);
                        el.explorerResponse.style.opacity = 1;
                    }, 150);
                }
            });
        });
    }

    // ==========================================================================
    // CONTACT FORM & REAL-TIME PAYLOAD PREVIEW
    // ==========================================================================
    function setupContactForm() {
        if (!el.contactForm) return;

        // Function to update payload JSON preview
        function updatePayloadPreview() {
            const payload = {
                name: el.contactName.value || "",
                email: el.contactEmail.value || "",
                message: el.contactMessage.value || ""
            };
            if (el.payloadPreview) {
                el.payloadPreview.textContent = JSON.stringify(payload, null, 2);
            }
        }

        // Bind input events to update payload preview
        [el.contactName, el.contactEmail, el.contactMessage].forEach(input => {
            if (input) {
                input.addEventListener('input', updatePayloadPreview);
            }
        });

        // Form Submit
        el.contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const submitBtn = el.contactForm.querySelector('button[type="submit"]');
            const originalBtnHtml = submitBtn.innerHTML;
            
            // Set loading state
            submitBtn.disabled = true;
            submitBtn.innerHTML = `
                <span class="ping-indicator" style="background-color: var(--warning); margin-right: 0.5rem; display: inline-block;"></span>
                <span>Sending...</span>
            `;

            if (el.apiResponsePanel) {
                el.apiResponsePanel.style.display = 'none';
            }

            // Web3Forms Integration Config
            const WEB3FORMS_ACCESS_KEY = "bd1f3efe-1153-4a64-a6e7-642793231cdf"; 

            try {
                const name = el.contactName.value;
                const email = el.contactEmail.value;
                const message = el.contactMessage.value;

                if (!name || !email || !message) {
                    throw new Error("Validation Error: Please fill in all required fields.");
                }

                let emailSent = false;
                let apiMessage = "Message logged in system database.";

                if (WEB3FORMS_ACCESS_KEY && WEB3FORMS_ACCESS_KEY !== "YOUR_WEB3FORMS_ACCESS_KEY_HERE") {
                    const response = await fetch("https://api.web3forms.com/submit", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            "Accept": "application/json"
                        },
                        body: JSON.stringify({
                            access_key: WEB3FORMS_ACCESS_KEY,
                            name: name,
                            email: email,
                            message: message,
                            subject: `Portfolio Contact from ${name}`
                        })
                    });

                    const resData = await response.json();
                    if (response.ok && resData.success) {
                        emailSent = true;
                        apiMessage = "Email dispatched successfully via Web3Forms gateway.";
                    } else {
                        throw new Error(resData.message || "Failed to dispatch email via Web3Forms API.");
                    }
                } else {
                    // Simulate latency for the mockup experience
                    await new Promise(resolve => setTimeout(resolve, 1000));
                    console.warn("⚠️ Web3Forms Access Key is missing or default. Email dispatch skipped (simulation mode).");
                    apiMessage = "Message simulation successful (Key not configured. Please get a free key from web3forms.com to send actual emails).";
                }

                // Render success status
                if (el.apiResponseStatus) {
                    el.apiResponseStatus.textContent = "200 OK";
                    el.apiResponseStatus.className = "api-status-code";
                }
                if (el.apiResponseTime) {
                    el.apiResponseTime.textContent = `${Math.floor(Math.random() * 50) + 120}ms`;
                }

                const successResponse = {
                    "status": "success",
                    "code": 200,
                    "timestamp": new Date().toISOString(),
                    "message": `Connection established successfully. Thank you, ${name}!`,
                    "email_dispatched": emailSent ? "Yes" : "No (Simulation Mode)",
                    "gateway_logs": apiMessage,
                    "routing": "API_GATEWAY_V1 ➔ web3forms-api-gateway ➔ contact-controller",
                    "actions": "I will review your message and reply via email within 24 hours."
                };

                if (el.apiResponseText) {
                    el.apiResponseText.textContent = JSON.stringify(successResponse, null, 2);
                    el.apiResponseText.classList.remove('error');
                }

                // Reset form fields and payload preview
                el.contactForm.reset();
                updatePayloadPreview();

            } catch (err) {
                // Render error status
                if (el.apiResponseStatus) {
                    el.apiResponseStatus.textContent = "400 Bad Request";
                    el.apiResponseStatus.className = "api-status-code error";
                }
                if (el.apiResponseTime) {
                    el.apiResponseTime.textContent = "25ms";
                }

                const errorResponse = {
                    "status": "error",
                    "code": 400,
                    "timestamp": new Date().toISOString(),
                    "error": err.message || "Invalid submission parameters."
                };

                if (el.apiResponseText) {
                    el.apiResponseText.textContent = JSON.stringify(errorResponse, null, 2);
                    el.apiResponseText.classList.add('error');
                }
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHtml;
                
                if (el.apiResponsePanel) {
                    el.apiResponsePanel.style.display = 'block';
                    el.apiResponsePanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }
            }
        });
    }

    // ==========================================================================
    // INTERACTIVE ERD / TECH CAPABILITY MAP
    // ==========================================================================
    const skillsData = {
        backend: {
            title: "Python & FastAPI Asynchronous Stack",
            desc: "Expertise in building high-throughput asynchronous APIs, implementing robust FastAPI routers, scoping SQLAlchemy query filters, and handling Pydantic v2 schemas.",
            tags: ["Python", "FastAPI", "PostgreSQL", "SQLAlchemy", "Pydantic", "Async Programming", "REST APIs", "Redis", "Alembic"]
        },
        databases: {
            title: "Relational & Cache Databases",
            desc: "Proficient in database design, Third Normal Form (3NF) relational constraints, indexing, transactions, and Redis key-value storage setups.",
            tags: ["PostgreSQL", "MySQL", "Oracle DB", "Redis", "Normalization (3NF)", "Query Tuning", "Indexes", "Transactions"]
        },
        programming: {
            title: "Languages & Frameworks",
            desc: "Strong foundations in systems languages and enterprise frameworks, allowing clean cross-language migration and implementation.",
            tags: ["Python", "Java", "C++", "Spring Boot", "Kotlin", "PHP/Laravel", "JavaScript", "C++17"]
        },
        tools: {
            title: "Systems Engineering & Workflow",
            desc: "Command over code analysis, testing lifecycles, and backend tooling environments to ensure type safety and styling standards.",
            tags: ["pytest", "Ruff", "mypy", "Git/GitHub", "Docker", "VS Code", "Postman", "Bash CLI"]
        },
        concepts: {
            title: "System Security & Design Pattern",
            desc: "Rigorous alignment with secure API standards, multi-tenant patterns, role-based authorization scopes, and clean layered architecture.",
            tags: ["JWT Auth", "RBAC / ABAC", "Multi-Tenancy", "Repository Pattern", "Service Layer", "Clean Code", "OOP & SOLID"]
        }
    };

    function setupErdInteractivity() {
        if (!el.techSelectBtns.length) return;

        el.techSelectBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const category = btn.getAttribute('data-cat');
                
                // Highlight button
                el.techSelectBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                // Highlight corresponding ERD table
                el.erdTables.forEach(table => {
                    table.classList.remove('active-relation');
                    if (table.getAttribute('data-table') === category) {
                        table.classList.add('active-relation');
                    }
                });

                // Update text panel
                updateExpertiseDisplay(category);
            });
        });

        // Add direct click listener to ERD tables
        el.erdTables.forEach(table => {
            table.addEventListener('click', () => {
                const tableCat = table.getAttribute('data-table');
                
                // Click matching category button
                const matchingBtn = Array.from(el.techSelectBtns).find(btn => btn.getAttribute('data-cat') === tableCat);
                if (matchingBtn) {
                    matchingBtn.click();
                }
            });
        });

        // Default display on load
        updateExpertiseDisplay('backend');
    }

    function updateExpertiseDisplay(category) {
        const info = skillsData[category];
        if (!info) return;

        el.expertiseTitle.textContent = info.title;
        el.expertiseDesc.textContent = info.desc;
        
        el.expertiseTags.innerHTML = info.tags.map(tag => `
            <span class="expertise-tag">${tag}</span>
        `).join('');
    }

    // ==========================================================================
    // KEYBOARD SHORTCUTS (CMS DOCK TRIGGER)
    // ==========================================================================
    function setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Secret keybind: Ctrl + Shift + P
            if (e.ctrlKey && e.shiftKey && e.key.toUpperCase() === 'P') {
                e.preventDefault();
                console.log('⚡ Secret developer gateway activated. Redirecting to admin projects panel.');
                
                // Redirect after a brief visual pause
                setTimeout(() => {
                    window.location.href = 'admin/index.html';
                }, 800);
            }
        });
    }

    // Run Engine Init
    init();
});
