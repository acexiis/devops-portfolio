// ============================================
// ENHANCED ADMIN PANEL WITH INLINE EDITING
// ============================================
// This version allows direct inline editing without popups

(function() {
    'use strict';
    
    console.log('🚀 Enhanced Admin Panel Loading...');
    
    // Global portfolio data
    let portfolioData = {};
    
    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAdminPanel);
    } else {
        initAdminPanel();
    }
    
    function initAdminPanel() {
        console.log('📋 Initializing Enhanced Admin Panel...');
        
        // Check if user is authenticated
        checkAuthentication();
        
        // Get elements
        const adminPanel = document.getElementById('adminPanel');
        const closeButton = document.getElementById('closeAdminBtn');
        const saveButton = document.getElementById('saveAllBtn');
        
        if (!adminPanel) {
            console.log('Admin panel not found - user may not be authenticated');
            return;
        }
        
        // Hide panel initially
        adminPanel.style.display = 'none';
        adminPanel.classList.remove('active');
        
        // Check for admin hash in URL
        if (window.location.hash === '#admin') {
            checkAndOpenAdmin();
        }
        
        // Listen for hash changes
        window.addEventListener('hashchange', () => {
            if (window.location.hash === '#admin') {
                checkAndOpenAdmin();
            }
        });
        
        if (closeButton) {
            closeButton.addEventListener('click', (e) => {
                e.preventDefault();
                closeAdminPanel();
            });
        }
        
        if (saveButton) {
            saveButton.addEventListener('click', (e) => {
                e.preventDefault();
                saveAllData();
            });
        }
        
        // Setup tab switching
        setupTabSwitching();
        
        console.log('✅ Admin panel initialized');
    }
    
    async function checkAuthentication() {
        try {
            const response = await fetch('/api/auth/check');
            const data = await response.json();
            
            if (!data.authenticated) {
                sessionStorage.removeItem('adminAuthenticated');
            } else {
                sessionStorage.setItem('adminAuthenticated', 'true');
            }
            
            return data.authenticated;
        } catch (error) {
            console.error('Auth check failed:', error);
            return false;
        }
    }
    
    async function checkAndOpenAdmin() {
        const isAuthenticated = await checkAuthentication();
        
        if (isAuthenticated) {
            openAdminPanel();
        } else {
            // Redirect to login
            window.location.href = '/admin-login';
        }
    }
    
    function setupTabSwitching() {
        document.querySelectorAll('.admin-tab[data-admin-tab]').forEach(tab => {
            tab.addEventListener('click', function(e) {
                e.preventDefault();
                const tabName = this.getAttribute('data-admin-tab');
                switchAdminTab(tabName);
            });
        });
    }
    
    function switchAdminTab(tabName) {
        // Update tabs
        document.querySelectorAll('.admin-tab').forEach(tab => {
            tab.classList.toggle('active', tab.getAttribute('data-admin-tab') === tabName);
        });
        
        // Update sections
        document.querySelectorAll('.admin-section').forEach(section => {
            section.style.display = 'none';
            section.classList.remove('active');
        });
        
        const targetSection = document.getElementById('admin-' + tabName);
        if (targetSection) {
            targetSection.style.display = 'block';
            targetSection.classList.add('active');
        }
    }
    
    // ============================================
    // OPEN/CLOSE FUNCTIONS
    // ============================================
    
    function openAdminPanel() {
        const adminPanel = document.getElementById('adminPanel');
        if (!adminPanel) return;
        
        console.log('📂 Opening admin panel...');
        adminPanel.style.display = 'block';
        void adminPanel.offsetHeight;
        
        requestAnimationFrame(() => {
            adminPanel.classList.add('active');
            loadAllData();
        });
    }
    
    function closeAdminPanel() {
        const adminPanel = document.getElementById('adminPanel');
        if (!adminPanel) return;
        
        adminPanel.classList.remove('active');
        setTimeout(() => {
            adminPanel.style.display = 'none';
        }, 400);
    }
    
    // ============================================
    // LOAD DATA
    // ============================================
    
    async function loadAllData() {
        console.log('📥 Loading all portfolio data...');
        
        try {
            const response = await fetch('/api/portfolio');
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            
            portfolioData = await response.json();
            console.log('✅ Data loaded:', portfolioData);
            
            // Populate all sections
            populateProfile();
            populateExperience();
            populateSkills();
            populateEducation();
            populateCertifications();
            populateProjects();
            
        } catch (error) {
            console.error('❌ Error loading data:', error);
            alert('Failed to load data: ' + error.message);
        }
    }
    
    // ============================================
    // POPULATE SECTIONS
    // ============================================
    
    function populateProfile() {
        if (!portfolioData.personal) return;
        
        setValue('adminName', portfolioData.personal.name);
        const title = readLoc(portfolioData.personal.title);
        setValue('adminTitleEn', title.en);
        setValue('adminTitleFr', title.fr);
        const bio = readLoc(portfolioData.personal.bio);
        setValue('adminBioEn', bio.en);
        setValue('adminBioFr', bio.fr);
        setValue('adminEmail', portfolioData.personal.email);
        setValue('adminLinkedIn', portfolioData.personal.social?.linkedin);
        setValue('adminGitHub', portfolioData.personal.social?.github);

        // Populate taglines
        const taglines = readLoc(portfolioData.personal.taglines);
        setValue('adminTaglinesEn', taglines.en || 'Azure Cloud Engineer\nDevOps Specialist\nLinux System Expert');
        setValue('adminTaglinesFr', taglines.fr);
        
        if (portfolioData.statistics) {
            const yearsStr = String(portfolioData.statistics.yearsExperience || '');
            setValue('adminYears', yearsStr.replace(/[^0-9]/g, ''));
            setValue('adminProjects', portfolioData.statistics.projectsCompleted?.replace(/[^0-9]/g, ''));
            setValue('adminCertCount', portfolioData.statistics.certifications?.replace(/[^0-9]/g, ''));
            setValue('adminUptime', portfolioData.statistics.uptimeAchieved);
        }
    }
    
    function populateExperience() {
        const container = document.getElementById('experience-list');
        if (!container) return;
        
        container.innerHTML = '<h4>Current Experience</h4>';
        
        if (!portfolioData.experience || portfolioData.experience.length === 0) {
            container.innerHTML += '<p style="color: #666;">No experience added yet</p>';
            return;
        }
        
        portfolioData.experience.forEach((exp, index) => {
            container.innerHTML += createExperienceEditForm(exp, index);
        });
    }
    
    function populateSkills() {
        const container = document.getElementById('skills-list');
        if (!container) return;
        
        container.innerHTML = '<h4>Current Skills</h4>';
        
        if (!portfolioData.skills) {
            portfolioData.skills = {};
            container.innerHTML += '<p style="color: #666;">No skills added yet</p>';
            return;
        }
        
        // Display all skill categories (except soft skills)
        const categories = Object.keys(portfolioData.skills).filter(cat => cat !== 'soft');
        
        categories.forEach(category => {
            // Show category even if empty to allow management
            container.innerHTML += `
                <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 20px;">
                    <h5 style="color: var(--accent-cyan); margin: 0;">${category.charAt(0).toUpperCase() + category.slice(1)} Skills</h5>
                    <button onclick="deleteCategory('${category}')" style="padding: 5px 10px; background: #f44336; color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 12px;">Delete Category</button>
                </div>
            `;
            
            if (portfolioData.skills[category] && portfolioData.skills[category].length > 0) {
                portfolioData.skills[category].forEach((skill, index) => {
                    container.innerHTML += createSkillEditForm(skill, category, index);
                });
            } else {
                container.innerHTML += `<p style="color: #666; font-size: 14px; margin-left: 20px;">No skills in this category yet</p>`;
            }
        });
        
        // Handle soft skills separately (bilingual: {en: [], fr: []}, legacy: plain array)
        const soft = portfolioData.skills.soft;
        const softEn = Array.isArray(soft) ? soft : (soft?.en || []);
        const softFr = Array.isArray(soft) ? [] : (soft?.fr || []);
        if (softEn.length > 0) {
            container.innerHTML += `<h5 style="color: var(--accent-cyan); margin-top: 20px;">Soft Skills (EN — FR)</h5>`;
            softEn.forEach((skill, index) => {
                container.innerHTML += createSoftSkillItem(softFr[index] ? `${skill} — ${softFr[index]}` : skill, index);
            });
        }
    }
    
    function populateEducation() {
        const container = document.getElementById('education-list');
        if (!container) return;
        
        container.innerHTML = '<h4>Current Education</h4>';
        
        if (!portfolioData.education || portfolioData.education.length === 0) {
            container.innerHTML += '<p style="color: #666;">No education added yet</p>';
            return;
        }
        
        portfolioData.education.forEach((edu, index) => {
            container.innerHTML += createEducationEditForm(edu, index);
        });
    }
    
    function populateCertifications() {
        const container = document.getElementById('certifications-list');
        if (!container) return;
        
        container.innerHTML = '<h4>Current Certifications</h4>';
        
        if (!portfolioData.certifications || portfolioData.certifications.length === 0) {
            container.innerHTML += '<p style="color: #666;">No certifications added yet</p>';
            return;
        }
        
        portfolioData.certifications.forEach((cert, index) => {
            container.innerHTML += createCertificationEditForm(cert, index);
        });
    }
    
    function populateProjects() {
        const container = document.getElementById('projects-list');
        if (!container) return;
        
        container.innerHTML = '<h4>Current Projects</h4>';
        
        if (!portfolioData.projects || portfolioData.projects.length === 0) {
            container.innerHTML += '<p style="color: #666;">No projects added yet</p>';
            return;
        }
        
        portfolioData.projects.forEach((project, index) => {
            container.innerHTML += createProjectEditForm(project, index);
        });
    }
    
    // ============================================
    // CREATE INLINE EDIT FORMS
    // ============================================
    
    function createExperienceEditForm(exp, index) {
        const techString = exp.technologies ? exp.technologies.join(', ') : '';
        const title = readLoc(exp.title);
        const duration = readLoc(exp.duration);
        const description = readLoc(exp.description);
        const achievements = readLoc(exp.achievements);

        return `
            <div class="item-card" style="background: rgba(255,255,255,0.05); padding: 20px; border-radius: 10px; margin-bottom: 20px;">
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 15px;">
                    <h5 style="color: var(--accent-cyan); margin: 0;">Experience #${index + 1}</h5>
                    <button onclick="removeExperience(${index})" style="padding: 5px 10px; background: #f44336; color: white; border: none; border-radius: 5px; cursor: pointer;">Remove</button>
                </div>

                <div class="form-group">
                    <label>Job Title (EN)</label>
                    <input type="text" id="exp-title-en-${index}" value="${title.en}" placeholder="Senior DevOps Engineer">
                </div>

                <div class="form-group">
                    <label>Job Title (FR)</label>
                    <input type="text" id="exp-title-fr-${index}" value="${title.fr}" placeholder="Ingénieur DevOps Senior">
                </div>

                <div class="form-group">
                    <label>Company</label>
                    <input type="text" id="exp-company-${index}" value="${exp.company || ''}" placeholder="Tech Company Inc.">
                </div>

                <div class="form-group">
                    <label>Location</label>
                    <input type="text" id="exp-location-${index}" value="${exp.location || ''}" placeholder="San Francisco, CA">
                </div>

                <div class="form-group">
                    <label>Duration (EN)</label>
                    <input type="text" id="exp-duration-en-${index}" value="${duration.en}" placeholder="2020 - Present">
                </div>

                <div class="form-group">
                    <label>Duration (FR)</label>
                    <input type="text" id="exp-duration-fr-${index}" value="${duration.fr}" placeholder="2020 - Aujourd'hui">
                </div>

                <div class="form-group">
                    <label>Description (EN)</label>
                    <textarea id="exp-description-en-${index}" placeholder="Job description...">${description.en}</textarea>
                </div>

                <div class="form-group">
                    <label>Description (FR)</label>
                    <textarea id="exp-description-fr-${index}" placeholder="Description du poste...">${description.fr}</textarea>
                </div>

                <div class="form-group">
                    <label>Technologies (comma-separated)</label>
                    <input type="text" id="exp-tech-${index}" value="${techString}" placeholder="Docker, Kubernetes, AWS">
                </div>

                <div class="form-group">
                    <label>Achievements EN (one per line)</label>
                    <textarea id="exp-achievements-en-${index}" placeholder="Achievement 1\nAchievement 2">${achievements.en}</textarea>
                </div>

                <div class="form-group">
                    <label>Achievements FR (one per line)</label>
                    <textarea id="exp-achievements-fr-${index}" placeholder="Réalisation 1\nRéalisation 2">${achievements.fr}</textarea>
                </div>

                <button onclick="updateExperience(${index})" style="padding: 8px 20px; background: #4CAF50; color: white; border: none; border-radius: 5px; cursor: pointer;">Update</button>
            </div>
        `;
    }
    
    function createSkillEditForm(skill, category, index) {
        return `
            <div class="item-card" style="background: rgba(255,255,255,0.05); padding: 15px; border-radius: 10px; margin-bottom: 10px;">
                <div style="display: grid; grid-template-columns: 2fr 1fr 1fr auto; gap: 10px; align-items: center;">
                    <input type="text" id="skill-name-${category}-${index}" value="${skill.name}" placeholder="Skill name">
                    <input type="number" id="skill-level-${category}-${index}" value="${skill.level}" min="0" max="100" placeholder="Level">
                    <input type="text" id="skill-cat-${category}-${index}" value="${skill.category}" placeholder="Category">
                    <div style="display: flex; gap: 5px;">
                        <button onclick="updateSkill('${category}', ${index})" style="padding: 5px 10px; background: #4CAF50; color: white; border: none; border-radius: 5px; cursor: pointer;">✓</button>
                        <button onclick="removeSkill('${category}', ${index})" style="padding: 5px 10px; background: #f44336; color: white; border: none; border-radius: 5px; cursor: pointer;">×</button>
                    </div>
                </div>
            </div>
        `;
    }
    
    function createSoftSkillItem(skill, index) {
        return `
            <div class="item-card" style="background: rgba(255,255,255,0.05); padding: 10px; border-radius: 10px; margin-bottom: 10px; display: inline-block; margin-right: 10px;">
                <span style="color: white;">${skill}</span>
                <button onclick="removeSoftSkill(${index})" style="margin-left: 10px; padding: 2px 8px; background: #f44336; color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 12px;">×</button>
            </div>
        `;
    }
    
    function createEducationEditForm(edu, index) {
        return `
            <div class="item-card" style="background: rgba(255,255,255,0.05); padding: 20px; border-radius: 10px; margin-bottom: 20px;">
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 15px;">
                    <h5 style="color: var(--accent-cyan); margin: 0;">Education #${index + 1}</h5>
                    <button onclick="removeEducation(${index})" style="padding: 5px 10px; background: #f44336; color: white; border: none; border-radius: 5px; cursor: pointer;">Remove</button>
                </div>
                
                <div class="form-group">
                    <label>Degree (EN)</label>
                    <input type="text" id="edu-degree-en-${index}" value="${readLoc(edu.degree).en}" placeholder="Bachelor of Computer Science">
                </div>

                <div class="form-group">
                    <label>Degree (FR)</label>
                    <input type="text" id="edu-degree-fr-${index}" value="${readLoc(edu.degree).fr}" placeholder="Licence en informatique">
                </div>

                <div class="form-group">
                    <label>School</label>
                    <input type="text" id="edu-school-${index}" value="${edu.school || ''}" placeholder="University Name">
                </div>

                <div class="form-group">
                    <label>Year</label>
                    <input type="text" id="edu-year-${index}" value="${edu.year || ''}" placeholder="2014 - 2018">
                </div>

                <div class="form-group">
                    <label>Description (EN)</label>
                    <textarea id="edu-description-en-${index}" placeholder="Education description...">${readLoc(edu.description).en}</textarea>
                </div>

                <div class="form-group">
                    <label>Description (FR)</label>
                    <textarea id="edu-description-fr-${index}" placeholder="Description de la formation...">${readLoc(edu.description).fr}</textarea>
                </div>
                
                <button onclick="updateEducation(${index})" style="padding: 8px 20px; background: #4CAF50; color: white; border: none; border-radius: 5px; cursor: pointer;">Update</button>
            </div>
        `;
    }
    
    function createCertificationEditForm(cert, index) {
        return `
            <div class="item-card" style="background: rgba(255,255,255,0.05); padding: 20px; border-radius: 10px; margin-bottom: 20px;">
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 15px;">
                    <h5 style="color: var(--accent-green); margin: 0;">Certification #${index + 1}</h5>
                    <button onclick="removeCertification(${index})" style="padding: 5px 10px; background: #f44336; color: white; border: none; border-radius: 5px; cursor: pointer;">Remove</button>
                </div>
                
                <div class="form-group">
                    <label>Certification Name</label>
                    <input type="text" id="cert-name-${index}" value="${cert.name || ''}" placeholder="Azure Solutions Architect">
                </div>
                
                <div class="form-group">
                    <label>Issuer</label>
                    <input type="text" id="cert-issuer-${index}" value="${cert.issuer || ''}" placeholder="Microsoft">
                </div>
                
                <div class="form-group">
                    <label>Date Obtained</label>
                    <input type="text" id="cert-date-${index}" value="${cert.date || ''}" placeholder="2023">
                </div>
                
                <div class="form-group">
                    <label>Valid Until</label>
                    <input type="text" id="cert-valid-${index}" value="${cert.validUntil || ''}" placeholder="2026">
                </div>
                
                <div class="form-group">
                    <label>Credential ID (optional)</label>
                    <input type="text" id="cert-id-${index}" value="${cert.credentialId || ''}" placeholder="AZ-305">
                </div>
                
                <button onclick="updateCertification(${index})" style="padding: 8px 20px; background: #4CAF50; color: white; border: none; border-radius: 5px; cursor: pointer;">Update</button>
            </div>
        `;
    }
    
    function createProjectEditForm(project, index) {
        const techString = project.technologies ? project.technologies.join(', ') : '';
        const description = readLoc(project.description);
        const features = readLoc(project.features);
        
        return `
            <div class="item-card" style="background: rgba(255,255,255,0.05); padding: 20px; border-radius: 10px; margin-bottom: 20px;">
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 15px;">
                    <h5 style="color: var(--gradient-3); margin: 0;">Project #${index + 1}</h5>
                    <button onclick="removeProject(${index})" style="padding: 5px 10px; background: #f44336; color: white; border: none; border-radius: 5px; cursor: pointer;">Remove</button>
                </div>
                
                <div class="form-group">
                    <label>Project Title</label>
                    <input type="text" id="proj-title-${index}" value="${project.title || ''}" placeholder="Project Name">
                </div>
                
                <div class="form-group">
                    <label>Category</label>
                    <select id="proj-category-${index}">
                        <option value="cloud" ${project.category === 'cloud' ? 'selected' : ''}>Cloud</option>
                        <option value="devops" ${project.category === 'devops' ? 'selected' : ''}>DevOps</option>
                        <option value="automation" ${project.category === 'automation' ? 'selected' : ''}>Automation</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label>Description (EN)</label>
                    <textarea id="proj-description-en-${index}" placeholder="Project description...">${description.en}</textarea>
                </div>

                <div class="form-group">
                    <label>Description (FR)</label>
                    <textarea id="proj-description-fr-${index}" placeholder="Description du projet...">${description.fr}</textarea>
                </div>

                <div class="form-group">
                    <label>Technologies (comma-separated)</label>
                    <input type="text" id="proj-tech-${index}" value="${techString}" placeholder="Python, Docker, AWS">
                </div>

                <div class="form-group">
                    <label>Features EN (one per line)</label>
                    <textarea id="proj-features-en-${index}" placeholder="Feature 1\nFeature 2">${features.en}</textarea>
                </div>

                <div class="form-group">
                    <label>Features FR (one per line)</label>
                    <textarea id="proj-features-fr-${index}" placeholder="Fonctionnalité 1\nFonctionnalité 2">${features.fr}</textarea>
                </div>
                
                <div class="form-group">
                    <label>GitHub URL (optional)</label>
                    <input type="text" id="proj-github-${index}" value="${project.links?.github || ''}" placeholder="https://github.com/...">
                </div>
                
                <div class="form-group">
                    <label>Demo URL (optional)</label>
                    <input type="text" id="proj-demo-${index}" value="${project.links?.demo || ''}" placeholder="https://demo.example.com">
                </div>
                
                <button onclick="updateProject(${index})" style="padding: 8px 20px; background: #4CAF50; color: white; border: none; border-radius: 5px; cursor: pointer;">Update</button>
            </div>
        `;
    }
    
    // ============================================
    // UPDATE FUNCTIONS (INLINE EDITING)
    // ============================================
    
    window.updateExperience = function(index) {
        const exp = portfolioData.experience[index];

        exp.title = writeLoc(getValue(`exp-title-fr-${index}`), getValue(`exp-title-en-${index}`));
        exp.company = getValue(`exp-company-${index}`) || exp.company;
        exp.location = getValue(`exp-location-${index}`) || exp.location;
        exp.duration = writeLoc(getValue(`exp-duration-fr-${index}`), getValue(`exp-duration-en-${index}`));
        exp.description = writeLoc(getValue(`exp-description-fr-${index}`), getValue(`exp-description-en-${index}`));

        const techValue = getValue(`exp-tech-${index}`);
        if (techValue) {
            exp.technologies = techValue.split(',').map(t => t.trim()).filter(t => t);
        }

        exp.achievements = writeLoc(getValue(`exp-achievements-fr-${index}`), getValue(`exp-achievements-en-${index}`), true);

        console.log('✅ Experience updated');
        showUpdateSuccess(`Experience #${index + 1} updated!`);
    };
    
    window.updateSkill = function(category, index) {
        const skill = portfolioData.skills[category][index];
        
        skill.name = getValue(`skill-name-${category}-${index}`) || skill.name;
        skill.level = parseInt(getValue(`skill-level-${category}-${index}`)) || skill.level;
        skill.category = getValue(`skill-cat-${category}-${index}`) || skill.category;
        
        console.log('✅ Skill updated');
        showUpdateSuccess(`${skill.name} skill updated!`);
    };
    
    window.updateEducation = function(index) {
        const edu = portfolioData.education[index];

        edu.degree = writeLoc(getValue(`edu-degree-fr-${index}`), getValue(`edu-degree-en-${index}`));
        edu.school = getValue(`edu-school-${index}`) || edu.school;
        edu.year = getValue(`edu-year-${index}`) || edu.year;
        edu.description = writeLoc(getValue(`edu-description-fr-${index}`), getValue(`edu-description-en-${index}`));
        
        console.log('✅ Education updated');
        showUpdateSuccess(`Education #${index + 1} updated!`);
    };
    
    window.updateCertification = function(index) {
        const cert = portfolioData.certifications[index];
        
        cert.name = getValue(`cert-name-${index}`) || cert.name;
        cert.issuer = getValue(`cert-issuer-${index}`) || cert.issuer;
        cert.date = getValue(`cert-date-${index}`) || cert.date;
        cert.validUntil = getValue(`cert-valid-${index}`) || cert.validUntil;
        cert.credentialId = getValue(`cert-id-${index}`) || cert.credentialId;
        
        console.log('✅ Certification updated');
        showUpdateSuccess(`Certification #${index + 1} updated!`);
    };
    
    window.updateProject = function(index) {
        const project = portfolioData.projects[index];
        
        project.title = getValue(`proj-title-${index}`) || project.title;
        project.category = getValue(`proj-category-${index}`) || project.category;
        project.description = writeLoc(getValue(`proj-description-fr-${index}`), getValue(`proj-description-en-${index}`));

        const techValue = getValue(`proj-tech-${index}`);
        if (techValue) {
            project.technologies = techValue.split(',').map(t => t.trim()).filter(t => t);
        }

        project.features = writeLoc(getValue(`proj-features-fr-${index}`), getValue(`proj-features-en-${index}`), true);
        
        if (!project.links) project.links = {};
        project.links.github = getValue(`proj-github-${index}`) || '';
        project.links.demo = getValue(`proj-demo-${index}`) || '';
        
        console.log('✅ Project updated');
        showUpdateSuccess(`Project #${index + 1} updated!`);
    };
    
    // ============================================
    // ADD FUNCTIONS (WITH INLINE FORMS)
    // ============================================
    
    window.addExperience = function() {
        const newExp = {
            title: 'New Position',
            company: 'Company Name',
            location: 'Location',
            duration: '2024 - Present',
            description: 'Job description',
            technologies: [],
            achievements: []
        };
        
        if (!portfolioData.experience) portfolioData.experience = [];
        portfolioData.experience.push(newExp);
        
        populateExperience();
        console.log('✅ Experience added');
        
        // Scroll to the new item
        setTimeout(() => {
            const container = document.getElementById('experience-list');
            if (container) {
                container.scrollTop = container.scrollHeight;
            }
        }, 100);
    };
    
    window.addSkill = function() {
        console.log('Opening Add Skill modal...');
        console.log('Current portfolioData.skills:', portfolioData.skills);
        
        // Ensure skills object exists
        if (!portfolioData.skills) {
            portfolioData.skills = {};
        }
        
        // Get ALL existing categories (excluding 'soft')
        let categories = Object.keys(portfolioData.skills).filter(cat => cat !== 'soft');
        console.log('Available categories:', categories);
        
        // If no categories exist, create defaults
        if (categories.length === 0) {
            console.log('No categories found, creating defaults...');
            portfolioData.skills.cloud = portfolioData.skills.cloud || [];
            portfolioData.skills.devops = portfolioData.skills.devops || [];
            portfolioData.skills.programming = portfolioData.skills.programming || [];
            portfolioData.skills.tools = portfolioData.skills.tools || [];
            categories = Object.keys(portfolioData.skills).filter(cat => cat !== 'soft');
        }
        
        console.log('Final categories for dropdown:', categories);
        
        // Create a modal for adding skill
        const modal = document.createElement('div');
        modal.id = 'skill-modal';
        modal.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
            padding: 30px;
            border-radius: 15px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.8);
            z-index: 200000;
            min-width: 450px;
            max-width: 90%;
            border: 1px solid rgba(255,255,255,0.1);
        `;
        
        // Build category options
        let categoryOptions = '';
        categories.forEach(cat => {
            categoryOptions += `<option value="${cat}" style="color: white; background: #2a2a2a;">${cat.charAt(0).toUpperCase() + cat.slice(1)}</option>`;
        });
        categoryOptions += '<option value="__new__" style="color: #10b981; background: #2a2a2a;">➕ Create New Category</option>';
        
        modal.innerHTML = `
            <h3 style="color: var(--accent-cyan); margin-bottom: 20px; font-size: 1.5rem;">Add New Skill</h3>
            
            <div class="form-group" style="margin-bottom: 15px;">
                <label style="color: #94a3b8; display: block; margin-bottom: 8px; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">Select Category</label>
                <select id="modal-skill-category" style="width: 100%; padding: 12px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; color: white; font-size: 16px; cursor: pointer;">
                    ${categoryOptions}
                </select>
            </div>
            
            <div class="form-group" id="new-category-group" style="display: none; margin-bottom: 15px;">
                <label style="color: #94a3b8; display: block; margin-bottom: 8px; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">New Category Name</label>
                <input type="text" id="modal-new-category" placeholder="e.g., database, networking" style="width: 100%; padding: 12px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; color: white; font-size: 16px;">
            </div>
            
            <div class="form-group" style="margin-bottom: 15px;">
                <label style="color: #94a3b8; display: block; margin-bottom: 8px; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">Skill Name</label>
                <input type="text" id="modal-skill-name" placeholder="e.g., Docker, Kubernetes" style="width: 100%; padding: 12px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; color: white; font-size: 16px;">
            </div>
            
            <div class="form-group" style="margin-bottom: 15px;">
                <label style="color: #94a3b8; display: block; margin-bottom: 8px; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">Proficiency Level (0-100)</label>
                <div style="display: flex; align-items: center; gap: 10px;">
                    <input type="range" id="modal-skill-level-range" min="0" max="100" value="80" style="flex: 1;">
                    <input type="number" id="modal-skill-level" min="0" max="100" value="80" style="width: 70px; padding: 8px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; color: white; text-align: center;">
                    <span style="color: #94a3b8;">%</span>
                </div>
            </div>
            
            <div class="form-group" style="margin-bottom: 20px;">
                <label style="color: #94a3b8; display: block; margin-bottom: 8px; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">Skill Type/Label</label>
                <input type="text" id="modal-skill-type" placeholder="e.g., Platform, Tool, Language, Framework" value="Tool" style="width: 100%; padding: 12px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; color: white; font-size: 16px;">
            </div>
            
            <div style="display: flex; gap: 10px;">
                <button onclick="confirmAddSkill()" style="flex: 1; padding: 14px; background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); border: none; border-radius: 8px; color: white; cursor: pointer; font-weight: 600; font-size: 16px; transition: all 0.3s;">✓ Add Skill</button>
                <button onclick="closeSkillModal()" style="flex: 1; padding: 14px; background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; color: white; cursor: pointer; font-size: 16px; transition: all 0.3s;">Cancel</button>
            </div>
        `;
        
        // Add backdrop
        const backdrop = document.createElement('div');
        backdrop.id = 'modal-backdrop';
        backdrop.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.7);
            backdrop-filter: blur(5px);
            z-index: 199999;
        `;
        backdrop.onclick = closeSkillModal;
        
        document.body.appendChild(backdrop);
        document.body.appendChild(modal);
        
        // Store modal reference
        window.currentSkillModal = modal;
        window.currentBackdrop = backdrop;
        
        // Setup event listeners AFTER modal is in DOM
        setTimeout(() => {
            // Handle category change
            const categorySelect = document.getElementById('modal-skill-category');
            if (categorySelect) {
                categorySelect.addEventListener('change', (e) => {
                    console.log('Category changed to:', e.target.value);
                    const newCategoryGroup = document.getElementById('new-category-group');
                    if (e.target.value === '__new__') {
                        newCategoryGroup.style.display = 'block';
                        document.getElementById('modal-new-category').focus();
                    } else {
                        newCategoryGroup.style.display = 'none';
                    }
                });
            }
            
            // Sync range and number input
            const rangeInput = document.getElementById('modal-skill-level-range');
            const numberInput = document.getElementById('modal-skill-level');
            if (rangeInput && numberInput) {
                rangeInput.addEventListener('input', (e) => {
                    numberInput.value = e.target.value;
                });
                numberInput.addEventListener('input', (e) => {
                    rangeInput.value = e.target.value;
                });
            }
            
            // Focus on first input
            document.getElementById('modal-skill-name').focus();
        }, 100);
    };
    
    window.confirmAddSkill = function() {
        console.log('Confirming skill addition...');
        
        const categorySelect = document.getElementById('modal-skill-category');
        if (!categorySelect) {
            console.error('Category select not found!');
            return;
        }
        
        let category = categorySelect.value;
        console.log('Selected category:', category);
        
        // Handle new category creation
        if (category === '__new__') {
            const newCategoryInput = document.getElementById('modal-new-category');
            category = newCategoryInput ? newCategoryInput.value.toLowerCase().trim() : '';
            
            if (!category) {
                alert('Please enter a category name');
                return;
            }
            
            console.log('Creating new category:', category);
            
            // Create new category if it doesn't exist
            if (!portfolioData.skills) portfolioData.skills = {};
            if (!portfolioData.skills[category]) {
                portfolioData.skills[category] = [];
            }
        }
        
        // Get skill details
        const skillName = document.getElementById('modal-skill-name')?.value || 'New Skill';
        const skillLevel = parseInt(document.getElementById('modal-skill-level')?.value) || 80;
        const skillType = document.getElementById('modal-skill-type')?.value || 'Tool';
        
        const newSkill = {
            name: skillName,
            level: skillLevel,
            category: skillType
        };
        
        console.log('Adding skill:', newSkill, 'to category:', category);
        
        // Ensure the category exists and add the skill
        if (!portfolioData.skills) portfolioData.skills = {};
        if (!portfolioData.skills[category]) portfolioData.skills[category] = [];
        
        portfolioData.skills[category].push(newSkill);
        
        console.log('Updated skills:', portfolioData.skills);
        
        // Close modal and refresh display
        closeSkillModal();
        populateSkills();
        showUpdateSuccess(`${newSkill.name} added to ${category} skills!`);
    };
    
    window.closeSkillModal = function() {
        if (window.currentSkillModal) {
            window.currentSkillModal.remove();
            window.currentSkillModal = null;
        }
        if (window.currentBackdrop) {
            window.currentBackdrop.remove();
            window.currentBackdrop = null;
        }
    };
    
    window.addSoftSkill = function() {
        const skillEn = prompt('Enter soft skill name (EN):') || 'New Soft Skill';
        const skillFr = prompt('Nom de la soft skill (FR) :') || skillEn;

        if (!portfolioData.skills) portfolioData.skills = {};
        let soft = portfolioData.skills.soft;
        // Migrate legacy plain-array format on the fly
        if (!soft || Array.isArray(soft)) {
            soft = { en: soft || [], fr: (soft || []).slice() };
            portfolioData.skills.soft = soft;
        }
        soft.en.push(skillEn);
        soft.fr.push(skillFr);
        populateSkills();
        console.log('✅ Soft skill added');
    };
    
    window.addCategory = function() {
        const categoryName = prompt('Enter new category name (e.g., database, networking):');
        if (categoryName) {
            const category = categoryName.toLowerCase().trim();
            
            // Ensure skills object exists
            if (!portfolioData.skills) {
                portfolioData.skills = {};
            }
            
            if (!portfolioData.skills[category]) {
                portfolioData.skills[category] = [];
                populateSkills();
                showUpdateSuccess(`Category "${category}" added! Don't forget to click "Save All Changes" to persist.`);
                console.log('✅ Category added:', category, 'Current skills:', portfolioData.skills);
            } else {
                alert('Category already exists!');
            }
        }
    };
    
    window.deleteCategory = function(category) {
        if (confirm(`Delete entire "${category}" category and all its skills?`)) {
            delete portfolioData.skills[category];
            populateSkills();
            showUpdateSuccess(`Category "${category}" deleted!`);
        }
    };
    
    window.addEducation = function() {
        const newEdu = {
            degree: 'Degree Name',
            school: 'University Name',
            year: '2020 - 2024',
            description: 'Education description'
        };
        
        if (!portfolioData.education) portfolioData.education = [];
        portfolioData.education.push(newEdu);
        
        populateEducation();
        console.log('✅ Education added');
    };
    
    window.addCertification = function() {
        const newCert = {
            name: 'New Certification',
            issuer: 'Issuing Organization',
            date: '2024',
            validUntil: '2027',
            credentialId: ''
        };
        
        if (!portfolioData.certifications) portfolioData.certifications = [];
        portfolioData.certifications.push(newCert);
        
        populateCertifications();
        console.log('✅ Certification added');
    };
    
    window.addProject = function() {
        const newProject = {
            title: 'New Project',
            category: 'devops',
            description: 'Project description',
            technologies: [],
            features: [],
            links: {
                github: '',
                demo: ''
            }
        };
        
        if (!portfolioData.projects) portfolioData.projects = [];
        portfolioData.projects.push(newProject);
        
        populateProjects();
        console.log('✅ Project added');
    };
    
    // ============================================
    // REMOVE FUNCTIONS
    // ============================================
    
    window.removeExperience = function(index) {
        if (confirm('Remove this experience?')) {
            portfolioData.experience.splice(index, 1);
            populateExperience();
            console.log('✅ Experience removed');
        }
    };
    
    window.removeSkill = function(category, index) {
        if (confirm('Remove this skill?')) {
            portfolioData.skills[category].splice(index, 1);
            populateSkills();
            console.log('✅ Skill removed');
        }
    };
    
    window.removeSoftSkill = function(index) {
        if (confirm('Remove this soft skill?')) {
            const soft = portfolioData.skills.soft;
            if (Array.isArray(soft)) {
                soft.splice(index, 1);
            } else {
                if (soft.en) soft.en.splice(index, 1);
                if (soft.fr) soft.fr.splice(index, 1);
            }
            populateSkills();
            console.log('✅ Soft skill removed');
        }
    };
    
    window.removeEducation = function(index) {
        if (confirm('Remove this education?')) {
            portfolioData.education.splice(index, 1);
            populateEducation();
            console.log('✅ Education removed');
        }
    };
    
    window.removeCertification = function(index) {
        if (confirm('Remove this certification?')) {
            portfolioData.certifications.splice(index, 1);
            populateCertifications();
            console.log('✅ Certification removed');
        }
    };
    
    window.removeProject = function(index) {
        if (confirm('Remove this project?')) {
            portfolioData.projects.splice(index, 1);
            populateProjects();
            console.log('✅ Project removed');
        }
    };
    
    // ============================================
    // SAVE ALL DATA
    // ============================================
    
    async function saveAllData() {
        console.log('💾 Saving all data...');
        
        const saveButton = document.getElementById('saveAllBtn');
        const originalText = saveButton.textContent;
        saveButton.textContent = 'Saving...';
        saveButton.disabled = true;
        
        try {
            // Update profile data from form
            portfolioData.personal = {
                ...portfolioData.personal,
                name: getValue('adminName') || portfolioData.personal.name,
                title: writeLoc(getValue('adminTitleFr'), getValue('adminTitleEn')),
                bio: writeLoc(getValue('adminBioFr'), getValue('adminBioEn')),
                email: getValue('adminEmail') || portfolioData.personal.email,
                taglines: writeLoc(getValue('adminTaglinesFr'), getValue('adminTaglinesEn') || 'DevOps Engineer', true),
                social: {
                    ...portfolioData.personal.social,
                    linkedin: getValue('adminLinkedIn') || portfolioData.personal.social?.linkedin,
                    github: getValue('adminGitHub') || portfolioData.personal.social?.github,
                    email: getValue('adminEmail') || portfolioData.personal.email
                }
            };
            
            // Update statistics
            const years = getValue('adminYears') || '5';
            const projects = getValue('adminProjects') || '30';
            const certs = getValue('adminCertCount') || '10';
            
            portfolioData.statistics = {
                ...portfolioData.statistics,
                yearsExperience: years + '+',
                projectsCompleted: projects + '+',
                certifications: certs + '+',
                uptimeAchieved: getValue('adminUptime') || '99.9%'
            };
            
            console.log('📤 Sending data to server...', portfolioData);
            
            // Send to server
            const response = await fetch('/api/portfolio', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(portfolioData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                console.log('✅ All data saved successfully!');
                showSaveSuccess();
                
                // Update UI
                updatePageContent(portfolioData);
                
                // Reload page after a short delay
                setTimeout(() => {
                    window.location.reload();
                }, 1500);
            } else {
                throw new Error(result.error || 'Save failed');
            }
            
        } catch (error) {
            console.error('❌ Save failed:', error);
            alert('❌ Error saving changes: ' + error.message);
        } finally {
            saveButton.textContent = originalText;
            saveButton.disabled = false;
        }
    }
    
    // ============================================
    // UI FEEDBACK FUNCTIONS
    // ============================================
    
    function showUpdateSuccess(message) {
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
            color: white;
            padding: 15px 25px;
            border-radius: 10px;
            box-shadow: 0 10px 30px rgba(16, 185, 129, 0.4);
            z-index: 999999;
            animation: slideIn 0.3s ease;
            font-weight: 600;
        `;
        toast.textContent = '✅ ' + message;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 2000);
    }
    
    function showSaveSuccess() {
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px 50px;
            border-radius: 20px;
            box-shadow: 0 20px 60px rgba(102, 126, 234, 0.6);
            z-index: 999999;
            animation: scaleIn 0.3s ease;
            font-size: 1.2rem;
            font-weight: 600;
        `;
        toast.textContent = '✅ All changes saved successfully!';
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'scaleOut 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 1500);
    }
    
    function updatePageContent(data) {
        // The page reloads right after a successful save; main.js re-renders
        // everything (including localized fields) at that point.
    }
    
    // Helper functions
    function getValue(elementId) {
        const element = document.getElementById(elementId);
        return element ? element.value : '';
    }

    // Bilingual helpers — JSON value <-> {fr, en} form fields.
    // Legacy plain strings/arrays are treated as EN.
    function readLoc(v) {
        const norm = x => Array.isArray(x) ? x.join('\n') : (x ?? '');
        if (v == null) return { fr: '', en: '' };
        if (typeof v === 'string' || Array.isArray(v)) return { fr: '', en: norm(v) };
        return { fr: norm(v.fr), en: norm(v.en) };
    }

    function writeLoc(frVal, enVal, asArray = false) {
        const split = s => (s || '').split('\n').map(x => x.trim()).filter(Boolean);
        return asArray
            ? { fr: split(frVal), en: split(enVal) }
            : { fr: frVal || '', en: enVal || '' };
    }
    
    function setValue(elementId, value) {
        const element = document.getElementById(elementId);
        if (element && value !== undefined && value !== null) {
            element.value = value;
        }
    }
    
    // Add CSS animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
        
        @keyframes scaleIn {
            from {
                transform: translate(-50%, -50%) scale(0.8);
                opacity: 0;
            }
            to {
                transform: translate(-50%, -50%) scale(1);
                opacity: 1;
            }
        }
        
        @keyframes scaleOut {
            from {
                transform: translate(-50%, -50%) scale(1);
                opacity: 1;
            }
            to {
                transform: translate(-50%, -50%) scale(0.8);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
    
    // Export for global access
    window.adminPanel = {
        open: openAdminPanel,
        close: closeAdminPanel,
        save: saveAllData,
        load: loadAllData
    };
    
    console.log('✅ Enhanced Admin Panel Loaded Successfully');
})();
