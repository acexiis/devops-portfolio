// ============================================
// MAIN.JS - FIXED VERSION WITH LOCATION & ACHIEVEMENTS
// ============================================
// This version displays location and achievements in the experience timeline

// Global portfolio data
let portfolioData = {};

// Initialize the application
document.addEventListener('DOMContentLoaded', async () => {
    console.log('Main.js: Initializing portfolio...');
    
    await loadPortfolioData();
    initializeUI();
    setupEventListeners();
    startAnimations();
    
    console.log('Main.js: Portfolio initialized successfully');
});

// ============================================
// DATA LOADING
// ============================================

async function loadPortfolioData() {
    try {
        const response = await fetch('/api/portfolio');
        portfolioData = await response.json();
        renderPortfolio();
        console.log('Main.js: Portfolio data loaded');
    } catch (error) {
        console.error('Failed to load portfolio data:', error);
        portfolioData = getDefaultData();
        renderPortfolio();
    }
}

function getDefaultData() {
    return {
        personal: {
            name: "John Doe",
            title: "DevOps Cloud Architect",
            bio: "Building scalable cloud solutions",
            taglines: ["Azure Expert", "DevOps Specialist", "Linux Administrator"]
        },
        statistics: {
            yearsExperience: "5+",
            projectsCompleted: "30+",
            certifications: "10+",
            uptimeAchieved: "99.9%"
        },
        experience: [],
        skills: {
            cloud: [],
            devops: [],
            programming: [],
            soft: []
        },
        projects: []
    };
}

// ============================================
// RENDER FUNCTIONS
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
    
    document.querySelector('.logo').textContent = personal.name || 'Portfolio';
    document.querySelector('.hero-text h1').textContent = personal.title || 'DevOps Engineer';
    document.querySelector('.hero-text p').textContent = personal.bio || '';
    
    if (personal.taglines && personal.taglines.length > 0) {
        startTypingAnimation(personal.taglines);
    }
}

function renderStatistics() {
    const { statistics } = portfolioData;
    const statGrid = document.querySelector('.stat-grid');
    
    if (!statGrid || !statistics) return;
    
    statGrid.innerHTML = `
        <div class="stat-item">
            <div class="stat-number">${statistics.yearsExperience}</div>
            <div class="stat-label">Years Experience</div>
        </div>
        <div class="stat-item">
            <div class="stat-number">${statistics.projectsCompleted}</div>
            <div class="stat-label">Projects Delivered</div>
        </div>
        <div class="stat-item">
            <div class="stat-number">${statistics.certifications}</div>
            <div class="stat-label">Certifications</div>
        </div>
        <div class="stat-item">
            <div class="stat-number">${statistics.uptimeAchieved}</div>
            <div class="stat-label">Uptime Achieved</div>
        </div>
    `;
}

function renderExperience() {
    const { experience } = portfolioData;
    const timeline = document.querySelector('.timeline');
    
    if (!timeline || !experience) return;
    
    const timelineItems = timeline.querySelectorAll('.timeline-item');
    timelineItems.forEach(item => item.remove());
    
    experience.forEach((exp, index) => {
        const timelineItem = document.createElement('div');
        timelineItem.className = 'timeline-item';
        timelineItem.style.animationDelay = `${index * 0.1}s`;
        
        // Build achievements HTML if they exist
        let achievementsHTML = '';
        if (exp.achievements && exp.achievements.length > 0) {
            achievementsHTML = `
                <div class="timeline-achievements">
                    <strong style="color: var(--accent-green); display: block; margin-bottom: 10px;">Key Achievements:</strong>
                    <ul style="margin: 0; padding-left: 20px;">
                        ${exp.achievements.map(achievement => 
                            `<li style="color: var(--text-secondary); margin-bottom: 5px;">${achievement}</li>`
                        ).join('')}
                    </ul>
                </div>
            `;
        }
        
        // Build the timeline item with location and achievements
        timelineItem.innerHTML = `
            <div class="timeline-dot"></div>
            <div class="timeline-content">
                <div class="timeline-date">${exp.duration}</div>
                <div class="timeline-title">${exp.title}</div>
                <div class="timeline-company">${exp.company}</div>
                ${exp.location ? `<div class="timeline-location" style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;">📍 ${exp.location}</div>` : ''}
                <div class="timeline-description">${exp.description}</div>
                ${achievementsHTML}
                <div class="timeline-tech">
                    ${exp.technologies.map(tech => `<span class="tech-tag">${tech}</span>`).join('')}
                </div>
            </div>
        `;
        
        timeline.appendChild(timelineItem);
    });
}

function renderSkills() {
    const { skills } = portfolioData;
    
    const hardSkillsGrid = document.querySelector('#hard-skills .hard-skills-grid');
    if (hardSkillsGrid && skills) {
        // Get ALL skill categories (excluding 'soft')
        const allHardSkills = [];
        Object.keys(skills).forEach(category => {
            if (category !== 'soft' && Array.isArray(skills[category])) {
                allHardSkills.push(...skills[category]);
            }
        });
        
        hardSkillsGrid.innerHTML = allHardSkills.map(skill => `
            <div class="skill-card">
                <div class="skill-icon">${getSkillIcon(skill.category)}</div>
                <div class="skill-name">${skill.name}</div>
                <div class="skill-level">
                    <div class="skill-bar">
                        <div class="skill-progress" style="width: ${skill.level}%"></div>
                    </div>
                </div>
                <p style="color: var(--text-secondary); margin-top: 15px; font-size: 0.9rem;">
                    ${skill.category}
                </p>
            </div>
        `).join('');
    }
    
    const softSkillsGrid = document.querySelector('#soft-skills .soft-skills-grid');
    if (softSkillsGrid && skills.soft) {
        softSkillsGrid.innerHTML = skills.soft.map(skill => `
            <div class="soft-skill-item">
                <div class="soft-skill-icon">${getSoftSkillIcon(skill)}</div>
                <h4>${skill}</h4>
            </div>
        `).join('');
    }
    
    // Render tools section with ALL non-soft skills
    const toolsGrid = document.querySelector('#tools-skills .hard-skills-grid');
    if (toolsGrid && skills) {
        // For the tools tab, we can either show just 'tools' category or all categories
        // Let's show all categories grouped
        let toolsHTML = '';
        
        Object.keys(skills).forEach(category => {
            if (category !== 'soft' && skills[category] && skills[category].length > 0) {
                skills[category].forEach(skill => {
                    toolsHTML += `
                        <div class="skill-card">
                            <div class="skill-icon">${getSkillIcon(skill.category)}</div>
                            <div class="skill-name">${skill.name}</div>
                            <div class="skill-level">
                                <div class="skill-bar">
                                    <div class="skill-progress" style="width: ${skill.level}%"></div>
                                </div>
                            </div>
                            <p style="color: var(--text-secondary); margin-top: 15px; font-size: 0.9rem;">
                                ${skill.category} <span style="color: var(--accent-cyan); font-size: 0.8rem;">(${category})</span>
                            </p>
                        </div>
                    `;
                });
            }
        });
        
        toolsGrid.innerHTML = toolsHTML;
    }
}

function renderEducation() {
    const { education } = portfolioData;
    const eduCards = document.querySelector('.education-cards');
    
    if (!eduCards || !education) return;
    
    eduCards.innerHTML = education.map(edu => `
        <div class="edu-card">
            <div class="edu-icon">🎓</div>
            <div class="edu-degree">${edu.degree}</div>
            <div class="edu-school">${edu.school}</div>
            <div class="edu-year">${edu.year}</div>
            <div class="edu-description">${edu.description}</div>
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
            <div class="cert-date">Valid until ${cert.validUntil}</div>
            ${cert.credentialId ? `<div class="cert-credential" style="color: var(--text-muted); font-size: 0.85rem; margin-top: 5px;">ID: ${cert.credentialId}</div>` : ''}
        </div>
    `).join('');
}

function renderProjects() {
    const { projects } = portfolioData;
    const projectsGrid = document.querySelector('.projects-grid');
    
    if (!projectsGrid || !projects) return;
    
    projectsGrid.innerHTML = projects.map(project => {
        // Build features HTML if they exist
        let featuresHTML = '';
        if (project.features && project.features.length > 0) {
            featuresHTML = `
                <div class="project-features" style="margin-bottom: 20px;">
                    <strong style="color: var(--accent-cyan); display: block; margin-bottom: 8px; font-size: 0.9rem;">Features:</strong>
                    <ul style="margin: 0; padding-left: 20px;">
                        ${project.features.map(feature => 
                            `<li style="color: var(--text-secondary); margin-bottom: 3px; font-size: 0.85rem;">${feature}</li>`
                        ).join('')}
                    </ul>
                </div>
            `;
        }
        
        return `
            <div class="project-card" data-category="${project.category}">
                <div class="project-image">
                    <div class="project-tech-stack">
                        ${project.technologies.slice(0, 3).map(tech => 
                            `<span class="tech-badge">${tech}</span>`
                        ).join('')}
                    </div>
                </div>
                <div class="project-content">
                    <h3 class="project-title">${project.title}</h3>
                    <p class="project-description">${project.description}</p>
                    ${featuresHTML}
                    <div class="project-links">
                        ${project.links?.github ? `
                            <a href="${project.links.github}" class="project-link" target="_blank">
                                <span>GitHub</span>
                                <span>→</span>
                            </a>
                        ` : ''}
                        ${project.links?.demo ? `
                            <a href="${project.links.demo}" class="project-link" target="_blank">
                                <span>Demo</span>
                                <span>→</span>
                            </a>
                        ` : ''}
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
            ${personal.social.email ? `<a href="mailto:${personal.social.email}" class="social-link"><span>📧</span></a>` : ''}
            ${personal.social.linkedin ? `<a href="${personal.social.linkedin}" class="social-link" target="_blank"><span>💼</span></a>` : ''}
            ${personal.social.github ? `<a href="${personal.social.github}" class="social-link" target="_blank"><span>🐙</span></a>` : ''}
            ${personal.social.twitter ? `<a href="${personal.social.twitter}" class="social-link" target="_blank"><span>🐦</span></a>` : ''}
        `;
    }
}

// ============================================
// UI INITIALIZATION
// ============================================

function initializeUI() {
    initParticles();
    initCustomCursor();
    initScrollEffects();
    initIntersectionObserver();
}

function initParticles() {
    const canvas = document.getElementById('particles-bg');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const particles = [];
    const particleCount = 50;
    
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 1;
            this.speedX = Math.random() * 1 - 0.5;
            this.speedY = Math.random() * 1 - 0.5;
            this.opacity = Math.random() * 0.5 + 0.2;
        }
        
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            
            if (this.x > canvas.width) this.x = 0;
            if (this.x < 0) this.x = canvas.width;
            if (this.y > canvas.height) this.y = 0;
            if (this.y < 0) this.y = canvas.height;
        }
        
        draw() {
            ctx.fillStyle = `rgba(6, 182, 212, ${this.opacity})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(particle => {
            particle.update();
            particle.draw();
        });
        
        requestAnimationFrame(animate);
    }
    
    animate();
    
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

function initCustomCursor() {
    const cursor = document.querySelector('.cursor');
    const cursorFollower = document.querySelector('.cursor-follower');
    
    if (!cursor || !cursorFollower) return;
    
    let mouseX = 0;
    let mouseY = 0;
    let cursorX = 0;
    let cursorY = 0;
    let followerX = 0;
    let followerY = 0;
    
    // Track mouse position with minimal overhead
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });
    
    // Use requestAnimationFrame for smooth animation
    function animateCursor() {
        // Immediate cursor update
        cursorX = mouseX;
        cursorY = mouseY;
        
        // Smooth follower animation
        followerX += (mouseX - followerX) * 0.1;
        followerY += (mouseY - followerY) * 0.1;
        
        // Use transform instead of left/top for better performance
        cursor.style.transform = `translate(${cursorX}px, ${cursorY}px) translate(-50%, -50%)`;
        cursorFollower.style.transform = `translate(${followerX}px, ${followerY}px) translate(-50%, -50%)`;
        
        requestAnimationFrame(animateCursor);
    }
    
    animateCursor();
}

function initScrollEffects() {
    const navbar = document.getElementById('navbar');
    
    window.addEventListener('scroll', () => {
        if (navbar) {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        }
    });
}

function initIntersectionObserver() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    const elementsToObserve = document.querySelectorAll(
        '.timeline-item, .skill-card, .project-card, .cert-card, .edu-card'
    );
    
    elementsToObserve.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'all 0.6s ease';
        observer.observe(el);
    });
}

// ============================================
// EVENT LISTENERS
// ============================================

function setupEventListeners() {
    // Smooth scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Skills tab switching
    document.querySelectorAll('.skill-tab[data-tab]').forEach(tab => {
        tab.addEventListener('click', (e) => {
            const tabName = e.target.getAttribute('data-tab');
            switchSkillTab(tabName);
        });
    });
    
    // Project filtering
    document.querySelectorAll('.filter-btn[data-filter]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const filter = e.target.getAttribute('data-filter');
            filterProjects(filter);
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
// ANIMATIONS
// ============================================

function startAnimations() {
    // Animations are started in renderHero
}

function startTypingAnimation(texts) {
    const typingElement = document.getElementById('typingText');
    if (!typingElement) return;
    
    let textIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    
    function type() {
        const currentText = texts[textIndex];
        
        if (isDeleting) {
            typingElement.textContent = currentText.substring(0, charIndex - 1);
            charIndex--;
        } else {
            typingElement.textContent = currentText.substring(0, charIndex + 1);
            charIndex++;
        }
        
        if (!isDeleting && charIndex === currentText.length) {
            setTimeout(() => { isDeleting = true; }, 2000);
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            textIndex = (textIndex + 1) % texts.length;
        }
        
        setTimeout(type, isDeleting ? 50 : 100);
    }
    
    type();
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function switchSkillTab(tab) {
    document.querySelectorAll('.skill-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.skills-content').forEach(c => c.classList.remove('active'));
    
    const activeTab = document.querySelector(`.skill-tab[data-tab="${tab}"]`);
    if (activeTab) activeTab.classList.add('active');
    
    const activeContent = document.getElementById(tab + '-skills');
    if (activeContent) activeContent.classList.add('active');
}

function filterProjects(category) {
    const projects = document.querySelectorAll('.project-card');
    
    projects.forEach(project => {
        if (category === 'all' || project.dataset.category === category) {
            project.style.display = 'block';
            project.style.animation = 'fadeIn 0.5s ease';
        } else {
            project.style.display = 'none';
        }
    });
    
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-filter') === category) {
            btn.classList.add('active');
        }
    });
}

async function handleContactSubmit(e) {
    e.preventDefault();
    
    const formData = {
        name: e.target.name.value,
        email: e.target.email.value,
        subject: e.target.subject.value,
        message: e.target.message.value
    };
    
    try {
        const response = await fetch('/api/contact', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert('✅ Message sent successfully! I will get back to you soon.');
            e.target.reset();
        } else {
            alert('❌ Failed to send message. Please try again.');
        }
    } catch (error) {
        console.error('Error sending message:', error);
        alert('❌ Error sending message. Please try again.');
    }
}

function getSkillIcon(category) {
    const icons = {
        'Platform': '☁️',
        'Containerization': '🐳',
        'Orchestration': '⚙️',
        'IaC': '📦',
        'CI/CD': '🔄',
        'Language': '💻',
        'Scripting': '📜',
        'Version Control': '🔧',
        'Automation': '🤖',
        'Monitoring': '📊',
        'Database': '🗄️',
        'Networking': '🌐',
        'Security': '🔒',
        'Framework': '🏗️',
        'Tool': '🔧',
        'Service': '⚡',
        'Cloud': '☁️',
        'DevOps': '♾️'
    };
    return icons[category] || '⚡';
}

function getSoftSkillIcon(skill) {
    const icons = {
        'Problem Solving': '💡',
        'Team Leadership': '👥',
        'Strategic Planning': '📈',
        'Project Management': '🎯',
        'Communication': '💬',
        'Continuous Learning': '📚',
        'Mentoring': '🤝',
        'Agile Methodologies': '🔄'
    };
    return icons[skill] || '⭐';
}

console.log('Main.js loaded successfully - with location and achievements display');
