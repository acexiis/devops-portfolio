#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('');
console.log('🚀 DevOps Portfolio Setup Script');
console.log('==================================');

// Define directory structure
const directories = [
    'public',
    'public/css',
    'public/js',
    'public/data',
    'public/images',
    'public/cv'
];

// Create directories
console.log('\n📁 Creating directory structure...');
directories.forEach(dir => {
    const dirPath = path.join(process.cwd(), dir);
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
        console.log(`   ✅ Created: ${dir}/`);
    } else {
        console.log(`   ℹ️  Exists: ${dir}/`);
    }
});

// Create .env file
console.log('\n📝 Creating configuration files...');
const envContent = `# Environment Configuration
PORT=3000
NODE_ENV=development

# Add your configuration here
# DATABASE_URL=
# API_KEY=
# SECRET_KEY=
`;

const envPath = path.join(process.cwd(), '.env');
if (!fs.existsSync(envPath)) {
    fs.writeFileSync(envPath, envContent);
    console.log('   ✅ Created: .env');
} else {
    console.log('   ℹ️  Exists: .env');
}

// Create .gitignore
const gitignoreContent = `# Dependencies
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Environment files
.env
.env.local
.env.production

# Production
/dist
/build

# Data files
contacts.json
*.log

# OS files
.DS_Store
Thumbs.db

# IDE files
.vscode/
.idea/
*.sublime-*

# Temporary files
*.tmp
*.temp
`;

const gitignorePath = path.join(process.cwd(), '.gitignore');
if (!fs.existsSync(gitignorePath)) {
    fs.writeFileSync(gitignorePath, gitignoreContent);
    console.log('   ✅ Created: .gitignore');
} else {
    console.log('   ℹ️  Exists: .gitignore');
}

// Create default portfolio.json if it doesn't exist
const portfolioPath = path.join(process.cwd(), 'public', 'data', 'portfolio.json');
if (!fs.existsSync(portfolioPath)) {
    const portfolioData = {
        personal: {
            name: "John Doe",
            title: "DevOps Cloud Architect",
            email: "john.doe@email.com",
            phone: "+1 234 567 8900",
            location: "San Francisco, CA",
            bio: "Transforming infrastructure into code, orchestrating containers at scale, and building resilient cloud-native solutions that power modern applications.",
            taglines: [
                "Azure Cloud Engineer",
                "DevOps Specialist",
                "Linux System Expert",
                "Infrastructure Architect",
                "Automation Engineer"
            ],
            social: {
                linkedin: "https://linkedin.com/in/johndoe",
                github: "https://github.com/johndoe",
                twitter: "https://twitter.com/johndoe",
                email: "john.doe@email.com"
            }
        },
        statistics: {
            yearsExperience: "8+",
            projectsCompleted: "50+",
            certifications: "15+",
            uptimeAchieved: "99.9%"
        },
        experience: [
            {
                id: 1,
                title: "Senior DevOps Engineer",
                company: "Tech Innovations Inc.",
                location: "San Francisco, CA",
                duration: "2022 - Present",
                description: "Leading cloud infrastructure initiatives, implementing GitOps workflows, and managing multi-cloud deployments serving millions of users globally.",
                technologies: ["Azure", "Kubernetes", "Terraform", "ArgoCD", "Jenkins"],
                achievements: [
                    "Reduced deployment time by 75%",
                    "Implemented zero-downtime deployment strategy",
                    "Saved $200K annually through infrastructure optimization"
                ]
            },
            {
                id: 2,
                title: "Cloud Engineer",
                company: "CloudScale Solutions",
                location: "Austin, TX",
                duration: "2020 - 2022",
                description: "Architected and deployed Azure-based solutions, reduced infrastructure costs by 40%, and improved deployment speed by 3x.",
                technologies: ["Azure DevOps", "Docker", "Jenkins", "Python", "Ansible"],
                achievements: [
                    "Migrated 50+ applications to cloud",
                    "Automated 90% of deployment processes",
                    "Designed disaster recovery strategy"
                ]
            },
            {
                id: 3,
                title: "Linux System Administrator",
                company: "DataCore Systems",
                location: "Seattle, WA",
                duration: "2018 - 2020",
                description: "Managed 200+ Linux servers, implemented automation scripts, and maintained 99.95% uptime for critical infrastructure.",
                technologies: ["RHEL", "Ansible", "Bash", "Monitoring", "VMware"],
                achievements: [
                    "Achieved 99.95% uptime SLA",
                    "Reduced manual tasks by 60%",
                    "Implemented comprehensive monitoring"
                ]
            }
        ],
        skills: {
            cloud: [
                { "name": "Azure", "level": 95, "category": "Platform" },
                { "name": "AWS", "level": 85, "category": "Platform" },
                { "name": "GCP", "level": 75, "category": "Platform" }
            ],
            devops: [
                { "name": "Docker", "level": 90, "category": "Containerization" },
                { "name": "Kubernetes", "level": 88, "category": "Orchestration" },
                { "name": "Terraform", "level": 92, "category": "IaC" },
                { "name": "Jenkins", "level": 85, "category": "CI/CD" },
                { "name": "GitLab CI", "level": 80, "category": "CI/CD" }
            ],
            programming: [
                { "name": "Python", "level": 88, "category": "Language" },
                { "name": "Bash", "level": 95, "category": "Scripting" },
                { "name": "Go", "level": 70, "category": "Language" },
                { "name": "PowerShell", "level": 75, "category": "Scripting" }
            ],
            tools: [
                { "name": "Git", "level": 95, "category": "Version Control" },
                { "name": "Ansible", "level": 85, "category": "Automation" },
                { "name": "Prometheus", "level": 80, "category": "Monitoring" },
                { "name": "Grafana", "level": 82, "category": "Monitoring" }
            ],
            soft: [
                "Problem Solving",
                "Team Leadership",
                "Strategic Planning",
                "Project Management",
                "Communication",
                "Continuous Learning",
                "Mentoring",
                "Agile Methodologies"
            ]
        },
        education: [
            {
                degree: "Bachelor of Computer Science",
                school: "University of Technology",
                year: "2014 - 2018",
                description: "Specialized in Systems Architecture and Network Administration. Graduated with honors (GPA: 3.8/4.0)."
            },
            {
                degree: "Cloud Architecture Specialization",
                school: "Cloud Academy",
                year: "2020",
                description: "Advanced training in multi-cloud strategies, microservices, and container orchestration."
            }
        ],
        certifications: [
            {
                name: "Azure Solutions Architect Expert",
                issuer: "Microsoft",
                date: "2023",
                validUntil: "2026",
                credentialId: "AZ-305"
            },
            {
                name: "Certified Kubernetes Administrator",
                issuer: "CNCF",
                date: "2023",
                validUntil: "2025",
                credentialId: "CKA-2300-0012"
            },
            {
                name: "AWS Solutions Architect",
                issuer: "Amazon",
                date: "2022",
                validUntil: "2025",
                credentialId: "AWS-SAA-C03"
            },
            {
                name: "Red Hat Certified Engineer",
                issuer: "Red Hat",
                date: "2023",
                validUntil: "2026",
                credentialId: "RHCE-230-456"
            },
            {
                name: "HashiCorp Terraform Associate",
                issuer: "HashiCorp",
                date: "2022",
                validUntil: "2025",
                credentialId: "TA-002"
            }
        ],
        projects: [
            {
                id: 1,
                title: "Multi-Region Cloud Platform",
                category: "cloud",
                description: "Architected a multi-region Azure platform handling 10M+ daily requests with auto-scaling and disaster recovery.",
                image: "/images/project1.jpg",
                technologies: ["Azure", "Kubernetes", "Terraform", "Python"],
                features: [
                    "Multi-region deployment",
                    "Auto-scaling based on traffic",
                    "99.99% uptime SLA",
                    "Disaster recovery < 1 hour"
                ],
                links: {
                    github: "https://github.com/johndoe/cloud-platform",
                    demo: "https://demo.example.com"
                }
            },
            {
                id: 2,
                title: "CI/CD Pipeline Revolution",
                category: "devops",
                description: "Implemented GitOps-based CI/CD reducing deployment time from hours to minutes with zero-downtime releases.",
                image: "/images/project2.jpg",
                technologies: ["Jenkins", "Docker", "GitOps", "ArgoCD"],
                features: [
                    "Automated testing pipeline",
                    "Blue-green deployments",
                    "Rollback capability",
                    "Security scanning"
                ],
                links: {
                    github: "https://github.com/johndoe/cicd-pipeline",
                    demo: "https://demo.example.com"
                }
            },
            {
                id: 3,
                title: "Infrastructure Automation Suite",
                category: "automation",
                description: "Built comprehensive automation tools saving 200+ hours monthly on repetitive infrastructure tasks.",
                image: "/images/project3.jpg",
                technologies: ["Python", "Ansible", "Terraform", "APIs"],
                features: [
                    "One-click infrastructure provisioning",
                    "Automated backup and recovery",
                    "Configuration management",
                    "Compliance checking"
                ],
                links: {
                    github: "https://github.com/johndoe/automation-suite",
                    demo: "https://demo.example.com"
                }
            }
        ]
    };

    fs.writeFileSync(portfolioPath, JSON.stringify(portfolioData, null, 2));
    console.log('   ✅ Created: public/data/portfolio.json');
} else {
    console.log('   ℹ️  Exists: public/data/portfolio.json');
}

// Create README.md
const readmeContent = `# DevOps Portfolio Website

A modern, responsive portfolio website for DevOps engineers built with Node.js, Express, and vanilla JavaScript.

## 🚀 Quick Start

\`\`\`bash
# Install dependencies
npm install

# Start development server
npm run dev

# Start production server
npm start
\`\`\`

Visit http://localhost:3000 to see your portfolio.

## 📁 Project Structure

\`\`\`
portfolio/
├── server.js           # Express server
├── package.json        # Dependencies
├── init.js            # Setup script
├── public/            
│   ├── index.html     # Main HTML file
│   ├── css/           
│   │   └── style.css  # Styles
│   ├── js/            
│   │   └── main.js    # Frontend JavaScript
│   ├── data/          
│   │   └── portfolio.json  # Portfolio data
│   └── images/        # Image assets
└── .env               # Environment variables
\`\`\`

## 🎨 Customization

1. Edit \`public/data/portfolio.json\` with your information
2. Add your images to \`public/images/\`
3. Customize colors in \`public/css/style.css\`
4. Use the Admin Panel to update content

## 🌐 Deployment

### Deploy to Heroku
\`\`\`bash
heroku create your-portfolio
git push heroku main
\`\`\`

### Deploy to Railway
\`\`\`bash
railway up
\`\`\`

### Deploy with PM2
\`\`\`bash
pm2 start server.js --name portfolio
pm2 save
pm2 startup
\`\`\`

## 📝 License

MIT License
`;

const readmePath = path.join(process.cwd(), 'README.md');
if (!fs.existsSync(readmePath)) {
    fs.writeFileSync(readmePath, readmeContent);
    console.log('   ✅ Created: README.md');
} else {
    console.log('   ℹ️  Exists: README.md');
}

// Display next steps
console.log('\n✨ Setup Complete!');
console.log('==================================');
console.log('\n📋 Next Steps:');
console.log('');
console.log('1. Install dependencies:');
console.log('   npm install');
console.log('');
console.log('2. Start the development server:');
console.log('   npm run dev');
console.log('');
console.log('3. Open your browser:');
console.log('   http://localhost:3000');
console.log('');
console.log('4. Customize your portfolio:');
console.log('   - Edit public/data/portfolio.json');
console.log('   - Add images to public/images/');
console.log('   - Use the Admin Panel button');
console.log('');
console.log('Happy coding! 🚀');
console.log('');
