// ============================================
// MAIN.JS — Redesign 2026
// Rendering, FR/EN i18n, GSAP animations
// ============================================

let portfolioData = {};

// ============================================
// I18N
// ============================================

const translations = {
    fr: {
        'nav.home': 'Accueil',
        'nav.experience': 'Expérience',
        'nav.skills': 'Compétences',
        'nav.education': 'Formation',
        'nav.certifications': 'Certifications',
        'nav.projects': 'Projets',
        'nav.contact': 'Contact',
        'hero.available': 'Disponible pour de nouveaux projets',
        'hero.role': 'Ingénieur <span class="grad">DevOps &amp; Cloud</span>',
        'hero.contact': 'Me contacter',
        'hero.projects': 'Voir mes projets ↓',
        'experience.kicker': 'Parcours',
        'experience.title': 'Expérience professionnelle',
        'skills.kicker': 'Stack',
        'skills.title': 'Compétences techniques',
        'education.kicker': 'Formation',
        'education.title': 'Formation',
        'certifications.kicker': 'Diplômes & certifs',
        'certifications.title': 'Certifications',
        'projects.kicker': 'Réalisations',
        'projects.title': 'Projets marquants',
        'contact.kicker': 'Contact',
        'contact.title': 'Construisons ensemble',
        'contact.subtitle': 'Prêt à transformer votre infrastructure ?',
        'filter.all': 'Tous',
        'filter.automation': 'Automatisation',
        'form.name': 'Votre nom',
        'form.email': 'Votre email',
        'form.subject': 'Sujet',
        'form.message': 'Votre message',
        'form.send': 'Envoyer le message',
        'form.sending': 'Envoi en cours…',
        'form.success': '✅ Message envoyé ! Je vous réponds rapidement.',
        'form.error': '❌ Échec de l\'envoi. Merci de réessayer.',
        'footer.built': 'Conçu avec',
        'stats.years': 'Années d\'expérience',
        'stats.projects': 'Projets livrés',
        'stats.certifications': 'Certifications',
        'stats.uptime': 'Uptime atteint',
        'skills.domain.cloud': 'Cloud',
        'skills.domain.devops': 'DevOps & IaC',
        'skills.domain.programming': 'Programmation',
        'skills.domain.tools': 'Outils',
        'skills.domain.ai': 'IA',
        'skills.domain.soft': 'Soft skills',
        'cert.validUntil': 'Valide jusqu\'en',
        'achievements.title': 'Réalisations clés :',
        'features.title': 'Fonctionnalités :'
    },
    en: {
        'nav.home': 'Home',
        'nav.experience': 'Experience',
        'nav.skills': 'Skills',
        'nav.education': 'Education',
        'nav.certifications': 'Certifications',
        'nav.projects': 'Projects',
        'nav.contact': 'Contact',
        'hero.available': 'Available for new projects',
        'hero.role': '<span class="grad">DevOps &amp; Cloud</span> Engineer',
        'hero.contact': 'Get in touch',
        'hero.projects': 'See my projects ↓',
        'experience.kicker': 'Career',
        'experience.title': 'Professional experience',
        'skills.kicker': 'Stack',
        'skills.title': 'Technical skills',
        'education.kicker': 'Background',
        'education.title': 'Education',
        'certifications.kicker': 'Credentials',
        'certifications.title': 'Certifications',
        'projects.kicker': 'Work',
        'projects.title': 'Featured projects',
        'contact.kicker': 'Contact',
        'contact.title': "Let's build together",
        'contact.subtitle': 'Ready to transform your infrastructure?',
        'filter.all': 'All',
        'filter.automation': 'Automation',
        'form.name': 'Your name',
        'form.email': 'Your email',
        'form.subject': 'Subject',
        'form.message': 'Your message',
        'form.send': 'Send message',
        'form.sending': 'Sending…',
        'form.success': "✅ Message sent! I'll get back to you soon.",
        'form.error': '❌ Failed to send. Please try again.',
        'footer.built': 'Built with',
        'stats.years': 'Years of experience',
        'stats.projects': 'Projects delivered',
        'stats.certifications': 'Certifications',
        'stats.uptime': 'Uptime achieved',
        'skills.domain.cloud': 'Cloud',
        'skills.domain.devops': 'DevOps & IaC',
        'skills.domain.programming': 'Programming',
        'skills.domain.tools': 'Tools',
        'skills.domain.ai': 'AI',
        'skills.domain.soft': 'Soft skills',
        'cert.validUntil': 'Valid until',
        'achievements.title': 'Key achievements:',
        'features.title': 'Features:'
    }
};

function detectLang() {
    const saved = localStorage.getItem('lang');
    if (saved === 'fr' || saved === 'en') return saved;
    return (navigator.language || 'en').toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

let lang = detectLang();

function t(key) {
    return (translations[lang] && translations[lang][key]) || key;
}

// Localized field accessor — backward compatible with plain strings/arrays
function loc(v) {
    if (v == null) return '';
    if (typeof v === 'string' || Array.isArray(v)) return v;
    return v[lang] ?? v.en ?? Object.values(v)[0] ?? '';
}

function applyI18n() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(el => {
        el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('.lang-switch button').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.lang === lang);
    });
}

function setLang(newLang) {
    if (newLang === lang) return;
    lang = newLang;
    localStorage.setItem('lang', lang);
    applyI18n();
    renderPortfolio();
    refreshScrollAnimations();
}

// ============================================
// INIT
// ============================================

const motionOK = () =>
    window.matchMedia('(prefers-reduced-motion: no-preference)').matches &&
    window.innerWidth > 1024;

const gsapOK = () => typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';

document.addEventListener('DOMContentLoaded', async () => {
    if (gsapOK()) gsap.registerPlugin(ScrollTrigger);
    applyI18n();
    await loadPortfolioData();
    initializeUI();
    setupEventListeners();
});

// ============================================
// DATA LOADING
// ============================================

async function loadPortfolioData() {
    try {
        const response = await fetch('/api/portfolio');
        portfolioData = await response.json();
    } catch (error) {
        console.error('Failed to load portfolio data:', error);
        portfolioData = getDefaultData();
    }
    renderPortfolio();
    refreshScrollAnimations();
}

function getDefaultData() {
    return {
        personal: {
            name: 'Xavier Pierre',
            title: 'DevOps & Cloud Engineer',
            bio: 'Building scalable cloud solutions',
            taglines: { en: ['DevOps Engineer'], fr: ['Ingénieur DevOps'] },
            social: {}
        },
        statistics: {
            yearsExperience: '11+',
            projectsCompleted: '10+',
            certifications: '8+',
            uptimeAchieved: '99.9%'
        },
        experience: [],
        skills: { cloud: [], devops: [], programming: [], tools: [], soft: [] },
        education: [],
        certifications: [],
        projects: []
    };
}

// ============================================
// RENDERING
// ============================================

function renderPortfolio() {
    renderHero();
    renderStatistics();
    renderExperience();
    renderSkills();
    renderEducation();
    renderCertifications();
    renderProjects();
    renderContact();
}

function renderHero() {
    const { personal } = portfolioData;
    if (!personal) return;

    const heroTitle = document.getElementById('heroTitle');
    if (heroTitle) {
        heroTitle.innerHTML = `${personal.name || 'Xavier Pierre'}<br>${t('hero.role')}`;
    }

    const bio = document.getElementById('heroBio');
    if (bio) bio.textContent = loc(personal.bio);

    const footerName = document.getElementById('footerName');
    if (footerName && personal.name) footerName.textContent = personal.name;

    const taglines = loc(personal.taglines);
    if (Array.isArray(taglines) && taglines.length > 0) {
        startTypingAnimation(taglines);
    }
}

function renderStatistics() {
    const { statistics } = portfolioData;
    const statGrid = document.getElementById('statsGrid');
    if (!statGrid || !statistics) return;

    const stats = [
        { value: statistics.yearsExperience, label: t('stats.years') },
        { value: statistics.projectsCompleted, label: t('stats.projects') },
        { value: statistics.certifications, label: t('stats.certifications') },
        { value: statistics.uptimeAchieved, label: t('stats.uptime') }
    ];

    statGrid.innerHTML = stats.map(s => `
        <div class="stat-item">
            <div class="stat-number" data-value="${s.value}">${s.value}</div>
            <div class="stat-label">${s.label}</div>
        </div>
    `).join('');
}

function renderExperience() {
    const { experience } = portfolioData;
    const timeline = document.querySelector('.timeline');
    if (!timeline || !experience) return;

    timeline.innerHTML = experience.map(exp => {
        const achievements = loc(exp.achievements);
        const achievementsHTML = Array.isArray(achievements) && achievements.length > 0 ? `
            <div class="timeline-achievements">
                <ul>${achievements.map(a => `<li>${a}</li>`).join('')}</ul>
            </div>` : '';

        return `
            <div class="timeline-item">
                <div class="timeline-dot"></div>
                <div class="timeline-date">${loc(exp.duration)}</div>
                <div class="timeline-title">${loc(exp.title)}</div>
                <div class="timeline-company">${exp.company || ''}</div>
                ${exp.location ? `<div class="timeline-location">📍 ${exp.location}</div>` : ''}
                <div class="timeline-description">${loc(exp.description)}</div>
                ${achievementsHTML}
                <div class="timeline-tech">
                    ${(exp.technologies || []).map(tech => `<span class="tech-tag">${tech}</span>`).join('')}
                </div>
            </div>
        `;
    }).join('');
}

const DOMAIN_META = {
    cloud: { icon: '☁️', key: 'skills.domain.cloud' },
    devops: { icon: '⚙️', key: 'skills.domain.devops' },
    programming: { icon: '💻', key: 'skills.domain.programming' },
    tools: { icon: '🧰', key: 'skills.domain.tools' },
    ai: { icon: '🤖', key: 'skills.domain.ai' }
};

function renderSkills() {
    const { skills } = portfolioData;
    const grid = document.querySelector('.skills-grid');
    if (!grid || !skills) return;

    let html = '';

    Object.keys(skills).forEach(domain => {
        if (domain === 'soft') return;
        const list = skills[domain];
        if (!Array.isArray(list) || list.length === 0) return;
        const meta = DOMAIN_META[domain] || { icon: '⚡', key: null };
        const title = meta.key ? t(meta.key) : domain;

        html += `
            <div class="skill-domain">
                <h3><span>${meta.icon}</span> ${title}</h3>
                ${list.map(skill => `
                    <div class="skill-row">
                        <div class="skill-meta"><b>${skill.name}</b><span>${skill.level}%</span></div>
                        <div class="skill-bar"><span class="skill-progress" data-level="${skill.level}" style="width:${skill.level}%"></span></div>
                    </div>
                `).join('')}
            </div>
        `;
    });

    const soft = loc(skills.soft);
    if (Array.isArray(soft) && soft.length > 0) {
        html += `
            <div class="skill-domain soft-skills-card">
                <h3><span>🤝</span> ${t('skills.domain.soft')}</h3>
                <div class="soft-chips">
                    ${soft.map(s => `<span class="chip">${s}</span>`).join('')}
                </div>
            </div>
        `;
    }

    grid.innerHTML = html;
}

function renderEducation() {
    const { education } = portfolioData;
    const eduCards = document.querySelector('.education-cards');
    if (!eduCards || !education) return;

    eduCards.innerHTML = education.map(edu => `
        <div class="edu-card">
            <div class="edu-icon">🎓</div>
            <div class="edu-degree">${loc(edu.degree)}</div>
            <div class="edu-school">${edu.school || ''}</div>
            <div class="edu-year">${edu.year || ''}</div>
            <div class="edu-description">${loc(edu.description)}</div>
        </div>
    `).join('');
}

function renderCertifications() {
    const { certifications } = portfolioData;
    const certCarousel = document.querySelector('.cert-carousel');
    if (!certCarousel || !certifications) return;

    certCarousel.innerHTML = certifications.map(cert => `
        <div class="cert-card">
            <div class="cert-icon">🏅</div>
            <div class="cert-name">${cert.name}</div>
            <div class="cert-issuer">${cert.issuer}</div>
            <div class="cert-date">${t('cert.validUntil')} ${cert.validUntil}</div>
            ${cert.credentialId ? `<div class="cert-credential">ID: ${cert.credentialId}</div>` : ''}
        </div>
    `).join('');
}

function renderProjects() {
    const { projects } = portfolioData;
    const projectsGrid = document.querySelector('.projects-grid');
    if (!projectsGrid || !projects) return;

    projectsGrid.innerHTML = projects.map(project => {
        const features = loc(project.features);
        const featuresHTML = Array.isArray(features) && features.length > 0 ? `
            <div class="project-features">
                <ul>${features.map(f => `<li>${f}</li>`).join('')}</ul>
            </div>` : '';

        const slug = (project.title || 'project').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

        return `
            <div class="project-card" data-category="${project.category}">
                <div class="project-image">
                    <span class="project-path">~/projects/${slug}</span>
                </div>
                <div class="project-content">
                    <h3 class="project-title">${project.title}</h3>
                    <p class="project-description">${loc(project.description)}</p>
                    ${featuresHTML}
                    <div class="project-tech">
                        ${(project.technologies || []).map(tech => `<span class="chip">${tech}</span>`).join('')}
                    </div>
                    <div class="project-links">
                        ${project.links?.github ? `<a href="${project.links.github}" class="project-link" target="_blank" rel="noopener">GitHub <span>→</span></a>` : ''}
                        ${project.links?.demo ? `<a href="${project.links.demo}" class="project-link" target="_blank" rel="noopener">Demo <span>→</span></a>` : ''}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function renderContact() {
    const { personal } = portfolioData;
    if (!personal || !personal.social) return;

    const socialLinks = document.querySelector('.social-links');
    if (socialLinks) {
        socialLinks.innerHTML = `
            ${personal.social.email ? `<a href="mailto:${personal.social.email}" class="social-link" aria-label="Email"><span>📧</span></a>` : ''}
            ${personal.social.linkedin ? `<a href="${personal.social.linkedin}" class="social-link" target="_blank" rel="noopener" aria-label="LinkedIn"><span>💼</span></a>` : ''}
            ${personal.social.github ? `<a href="${personal.social.github}" class="social-link" target="_blank" rel="noopener" aria-label="GitHub"><span>🐙</span></a>` : ''}
        `;
    }
}

// ============================================
// UI INITIALIZATION
// ============================================

function initializeUI() {
    if (motionOK()) {
        initParticles();
        initCustomCursor();
    }
    initScrollEffects();
}

function initParticles() {
    const canvas = document.getElementById('particles-bg');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let W, H;
    const particles = [];
    const COUNT = 55;
    const LINK_DIST = 110;

    function resize() {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < COUNT; i++) {
        particles.push({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            vx: (Math.random() - 0.5) * 0.3,
            vy: (Math.random() - 0.5) * 0.3,
            r: Math.random() * 1.6 + 0.4
        });
    }

    (function loop() {
        ctx.clearRect(0, 0, W, H);

        for (const p of particles) {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < 0 || p.x > W) p.vx *= -1;
            if (p.y < 0 || p.y > H) p.vy *= -1;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
            ctx.fill();
        }

        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const a = particles[i], b = particles[j];
                const d = Math.hypot(a.x - b.x, a.y - b.y);
                if (d < LINK_DIST) {
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.strokeStyle = `rgba(34, 211, 238, ${0.12 * (1 - d / LINK_DIST)})`;
                    ctx.stroke();
                }
            }
        }

        requestAnimationFrame(loop);
    })();
}

function initCustomCursor() {
    const cursor = document.querySelector('.cursor');
    const follower = document.querySelector('.cursor-follower');
    if (!cursor || !follower) return;

    let mouseX = -100, mouseY = -100;
    let fx = -100, fy = -100;

    document.addEventListener('mousemove', e => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    document.addEventListener('mouseover', e => {
        const interactive = e.target.closest('a, button, .filter-btn, .stat-item, .project-card, [onclick]');
        follower.classList.toggle('is-hover', !!interactive);
    });

    (function animate() {
        fx += (mouseX - fx) * 0.12;
        fy += (mouseY - fy) * 0.12;
        cursor.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
        follower.style.transform = `translate(${fx}px, ${fy}px) translate(-50%, -50%)`;
        requestAnimationFrame(animate);
    })();
}

function initScrollEffects() {
    const navbar = document.getElementById('navbar');
    const progress = document.getElementById('scrollProgress');

    window.addEventListener('scroll', () => {
        if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 50);
        if (progress) {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            progress.style.width = max > 0 ? `${(window.scrollY / max) * 100}%` : '0%';
        }
    }, { passive: true });
}

// ============================================
// GSAP SCROLL ANIMATIONS
// ============================================

function refreshScrollAnimations() {
    if (!gsapOK() || !motionOK()) return;

    ScrollTrigger.getAll().forEach(st => st.kill());
    gsap.killTweensOf('*');
    gsap.set('.hero-text > *, .stat-item, .section-head, .timeline-item, .skill-domain, .edu-card, .cert-card, .project-card, .contact-form, .orb1, .orb2', { clearProps: 'all' });

    // Hero entrance
    gsap.from('.hero-text > *', {
        opacity: 0, y: 26, duration: 0.7, stagger: 0.1, ease: 'power2.out'
    });
    gsap.from('.stat-item', {
        opacity: 0, y: 26, duration: 0.7, stagger: 0.1, delay: 0.3, ease: 'power2.out'
    });

    // Animated counters
    document.querySelectorAll('.stat-number').forEach(el => {
        const raw = el.dataset.value || el.textContent;
        const match = raw.match(/^([\d.]+)(.*)$/);
        if (!match) return;
        const target = parseFloat(match[1]);
        const suffix = match[2] || '';
        const decimals = (match[1].split('.')[1] || '').length;
        const counter = { v: 0 };
        gsap.to(counter, {
            v: target,
            duration: 1.6,
            ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 90%' },
            onUpdate() {
                el.textContent = counter.v.toFixed(decimals) + suffix;
            }
        });
    });

    // Section reveals
    document.querySelectorAll('.section .section-head').forEach(el => {
        gsap.from(el, {
            opacity: 0, y: 30, duration: 0.7, ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 85%' }
        });
    });

    // Card staggers per container
    [
        ['.timeline', '.timeline-item'],
        ['.skills-grid', '.skill-domain'],
        ['.education-cards', '.edu-card'],
        ['.cert-carousel', '.cert-card'],
        ['.projects-grid', '.project-card']
    ].forEach(([container, item]) => {
        const items = document.querySelectorAll(`${container} ${item}`);
        if (!items.length) return;
        gsap.from(items, {
            opacity: 0, y: 34, duration: 0.65, stagger: 0.12, ease: 'power2.out',
            scrollTrigger: { trigger: container, start: 'top 82%' }
        });
    });

    // Skill bars fill on scroll
    document.querySelectorAll('.skill-progress').forEach(bar => {
        gsap.fromTo(bar,
            { width: 0 },
            {
                width: `${bar.dataset.level}%`,
                duration: 1.2,
                ease: 'power2.out',
                scrollTrigger: { trigger: bar, start: 'top 90%' }
            }
        );
    });

    // Orb parallax
    gsap.to('.orb1', {
        y: 180, ease: 'none',
        scrollTrigger: { trigger: 'body', start: 'top top', end: 'bottom bottom', scrub: 1.2 }
    });
    gsap.to('.orb2', {
        y: -140, ease: 'none',
        scrollTrigger: { trigger: 'body', start: 'top top', end: 'bottom bottom', scrub: 1.2 }
    });

    // Contact form reveal
    gsap.from('.contact-form', {
        opacity: 0, y: 30, duration: 0.7, ease: 'power2.out',
        scrollTrigger: { trigger: '.contact-form', start: 'top 85%' }
    });
}

// ============================================
// EVENT LISTENERS
// ============================================

function setupEventListeners() {
    // Language toggle
    document.querySelectorAll('.lang-switch button').forEach(btn => {
        btn.addEventListener('click', () => setLang(btn.dataset.lang));
    });

    // Smooth scrolling for anchors
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // Project filtering
    document.querySelectorAll('.filter-btn[data-filter]').forEach(btn => {
        btn.addEventListener('click', e => {
            filterProjects(e.target.getAttribute('data-filter'));
        });
    });

    // Contact form
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactSubmit);
    }

    // Get in touch button
    const getInTouchBtn = document.getElementById('getInTouchBtn');
    if (getInTouchBtn) {
        getInTouchBtn.addEventListener('click', () => {
            document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
        });
    }
}

// ============================================
// TYPING ANIMATION
// ============================================

let typingTimer = null;

function startTypingAnimation(texts) {
    const typingElement = document.getElementById('typingText');
    if (!typingElement) return;

    if (typingTimer) clearTimeout(typingTimer);

    let textIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function type() {
        const currentText = texts[textIndex];

        if (isDeleting) {
            charIndex--;
        } else {
            charIndex++;
        }
        typingElement.textContent = currentText.substring(0, charIndex);

        let delay = isDeleting ? 40 : 85;

        if (!isDeleting && charIndex === currentText.length) {
            isDeleting = true;
            delay = 1900;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            textIndex = (textIndex + 1) % texts.length;
            delay = 300;
        }

        typingTimer = setTimeout(type, delay);
    }

    type();
}

// ============================================
// PROJECT FILTERING
// ============================================

function filterProjects(category) {
    document.querySelectorAll('.project-card').forEach(project => {
        const show = category === 'all' || project.dataset.category === category;
        project.style.display = show ? 'block' : 'none';
        if (show) project.style.animation = 'fadeIn 0.5s ease';
    });

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-filter') === category);
    });
}

// ============================================
// CONTACT FORM
// ============================================

async function handleContactSubmit(e) {
    e.preventDefault();

    const form = e.target;
    const submitBtn = form.querySelector('.submit-btn');

    let status = form.querySelector('.form-status');
    if (!status) {
        status = document.createElement('p');
        status.className = 'form-status';
        form.appendChild(status);
    }

    const formData = {
        name: form.name.value,
        email: form.email.value,
        subject: form.subject.value,
        message: form.message.value
    };

    submitBtn.disabled = true;
    status.className = 'form-status';
    status.textContent = t('form.sending');

    try {
        const response = await fetch('/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        const result = await response.json();

        if (result.success) {
            status.className = 'form-status ok';
            status.textContent = t('form.success');
            form.reset();
        } else {
            status.className = 'form-status err';
            status.textContent = t('form.error');
        }
    } catch (error) {
        console.error('Error sending message:', error);
        status.className = 'form-status err';
        status.textContent = t('form.error');
    } finally {
        submitBtn.disabled = false;
    }
}
