// ==========================================================================
// RESUME SELECTION MODAL COMPONENT (scripts/resume-modal.js)
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
    // 1. Resume data array storing configuration details for all CV versions
    const resumes = [
        {
            title: "Frontend Developer",
            description: "React, JavaScript, TypeScript, HTML, CSS, UI Development",
            filename: "resume/khushnood-frontend-developer-isb.pdf",
            class: "frontend",
            accentColor: "#3B82F6",
            icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="resume-card-icon"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>`
        },
        {
            title: "AI/ML Engineer",
            description: "Python, Machine Learning, Deep Learning, Data Science",
            filename: "resume/khushnood-ai-ml-isb.pdf",
            class: "aiml",
            accentColor: "#A78BFA",
            icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="resume-card-icon"><circle cx="12" cy="5" r="2.5"></circle><circle cx="5" cy="12" r="2.5"></circle><circle cx="19" cy="12" r="2.5"></circle><circle cx="12" cy="19" r="2.5"></circle><line x1="12" y1="7.5" x2="12" y2="16.5"></line><line x1="6.8" y1="10.8" x2="17.2" y2="13.2"></line><line x1="17.2" y1="10.8" x2="6.8" y2="13.2"></line><line x1="12" y1="7.5" x2="5" y2="12"></line><line x1="12" y1="7.5" x2="19" y2="12"></line><line x1="5" y1="12" x2="12" y2="16.5"></line><line x1="19" y1="12" x2="12" y2="16.5"></line></svg>`
        },
        {
            title: "Full Stack Developer",
            description: "MERN Stack, APIs, Databases, Backend Development",
            filename: "resume/khushnood-mern-stack-isb.pdf",
            class: "fullstack",
            accentColor: "#10B981",
            icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="resume-card-icon"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"></path></svg>`
        }
    ];

    // 2. Construct and inject the modal HTML structure into body
    const modalHTML = `
        <div class="resume-modal-overlay" id="resumeModalOverlay" aria-hidden="true">
            <div class="resume-modal-container" id="resumeModalContainer" role="dialog" aria-modal="true" aria-labelledby="resumeModalTitle" aria-describedby="resumeModalDesc" tabindex="-1">
                <div class="resume-modal-header">
                    <div class="resume-modal-header-text">
                        <h2 class="resume-modal-title" id="resumeModalTitle">
                            <span class="title-mono">&gt; </span>Choose a Resume
                        </h2>
                        <p class="resume-modal-desc" id="resumeModalDesc">
                            Select the resume that best matches the role you're hiring for.
                        </p>
                    </div>
                    <button class="resume-modal-close" id="resumeModalClose" aria-label="Close resume selection dialog">&times;</button>
                </div>
                <div class="resume-cards-grid" id="resumeCardsGrid">
                    ${resumes.map(r => `
                        <div class="resume-card ${r.class}" style="--accent-color: ${r.accentColor}">
                            <div class="resume-card-icon-container">
                                ${r.icon}
                            </div>
                            <h3 class="resume-card-title">${r.title}</h3>
                            <p class="resume-card-desc">${r.description}</p>
                            <a href="${r.filename}" download class="resume-card-btn" aria-label="Download ${r.title} Resume (PDF)">
                                <span>Download</span>
                                <span class="resume-card-btn-arrow">📥</span>
                            </a>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // 3. Cache DOM Elements
    const overlay = document.getElementById('resumeModalOverlay');
    const container = document.getElementById('resumeModalContainer');
    const closeBtn = document.getElementById('resumeModalClose');
    let triggerElement = null;

    // 4. Trap Focus (A11y constraint)
    const getFocusableElements = () => {
        return [
            closeBtn,
            ...Array.from(container.querySelectorAll('.resume-card-btn'))
        ];
    };

    const trapFocus = (e) => {
        if (e.key !== 'Tab') return;

        const focusable = getFocusableElements();
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) { // Shift + Tab
            if (document.activeElement === first) {
                last.focus();
                e.preventDefault();
            }
        } else { // Tab
            if (document.activeElement === last) {
                first.focus();
                e.preventDefault();
            }
        }
    };

    // 5. Modal Operations
    const openModal = (trigger) => {
        triggerElement = trigger;
        overlay.classList.add('open');
        overlay.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden'; // Prevent background scrolling

        // Shift focus to container for screen readers, or fallback to close button
        container.focus();

        // Attach listeners for closing and tabbing
        document.addEventListener('keydown', handleKeydown);
        overlay.addEventListener('click', handleOverlayClick);
    };

    const closeModal = () => {
        overlay.classList.remove('open');
        overlay.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = ''; // Restore scroll

        // Cleanup keydown/click listeners
        document.removeEventListener('keydown', handleKeydown);
        overlay.removeEventListener('click', handleOverlayClick);

        // Restore focus to original button
        if (triggerElement) {
            triggerElement.focus();
        }
    };

    // 6. Event Handlers
    const handleKeydown = (e) => {
        if (e.key === 'Escape') {
            closeModal();
        } else if (e.key === 'Tab') {
            trapFocus(e);
        }
    };

    const handleOverlayClick = (e) => {
        if (e.target === overlay) {
            closeModal();
        }
    };

    closeBtn.addEventListener('click', closeModal);

    // 7. Event Interceptors for all "Download Resume" nodes
    const attachResumeListeners = () => {
        const resumeElements = document.querySelectorAll('a[href*="resume/cv.pdf"], .nav-btn-resume, a[href$="cv.pdf"]');
        
        resumeElements.forEach(element => {
            // Intercept normal click events and open the modal instead
            element.addEventListener('click', (e) => {
                e.preventDefault();
                openModal(e.currentTarget);
            });
        });
    };

    // Execute interceptors
    attachResumeListeners();
});
