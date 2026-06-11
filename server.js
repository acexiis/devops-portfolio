// ============================================
// ENHANCED SERVER WITH AUTHENTICATION & SMTP
// ============================================

const express = require('express');
const path = require('path');
const fs = require('fs').promises;
const dotenv = require('dotenv');
const compression = require('compression');
const helmet = require('helmet');
const cors = require('cors');
const nodemailer = require('nodemailer');
const crypto = require('crypto');
const session = require('express-session');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const USE_DATABASE = process.env.USE_DATABASE === 'true';

// ============================================
// AUTHENTICATION CONFIGURATION
// ============================================
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH || crypto.createHash('sha256').update(process.env.ADMIN_PASSWORD || 'changeme').digest('hex');
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

// ============================================
// SESSION MIDDLEWARE
// ============================================
// Behind a reverse proxy (Traefik terminates TLS and forwards plain HTTP),
// Express must trust the X-Forwarded-Proto header so req.secure is correct.
// Without this, secure session cookies are never set in production and the
// admin login silently fails to persist.
if (process.env.TRUST_PROXY === 'true') {
    app.set('trust proxy', 1);
}

app.use(session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

// ============================================
// EMAIL CONFIGURATION
// ============================================
let emailTransporter = null;

function initializeEmailTransporter() {
    // Check if SMTP configuration exists
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
        emailTransporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: process.env.SMTP_PORT || 587,
            secure: process.env.SMTP_SECURE === 'true',
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            },
            tls: {
                rejectUnauthorized: false
            }
        });

        emailTransporter.verify(function(error, success) {
            if (error) {
                console.log('❌ SMTP connection failed:', error);
                console.log('📧 Email sending will be disabled');
                emailTransporter = null;
            } else {
                console.log('✅ SMTP server is ready to send emails');
            }
        });
    } else {
        console.log('📧 SMTP not configured. Add SMTP settings to .env file to enable email sending');
    }
}

// ============================================
// AUTHENTICATION MIDDLEWARE
// ============================================
function requireAuth(req, res, next) {
    if (req.session && req.session.authenticated) {
        return next();
    } else {
        return res.status(401).json({ error: 'Authentication required' });
    }
}

// ============================================
// STORAGE OPTIONS
// ============================================
class JsonStorage {
    constructor() {
        this.dataPath = path.join(__dirname, 'public', 'data', 'portfolio.json');
        this.backupPath = path.join(__dirname, 'public', 'data', 'portfolio-backup.json');
    }

    async read() {
        try {
            const data = await fs.readFile(this.dataPath, 'utf-8');
            return JSON.parse(data);
        } catch (error) {
            console.error('Error reading JSON:', error);
            return this.getDefaultData();
        }
    }

    async write(data) {
        try {
            try {
                const currentData = await fs.readFile(this.dataPath, 'utf-8');
                await fs.writeFile(this.backupPath, currentData);
            } catch (e) {
                // No backup if file doesn't exist yet
            }

            await fs.writeFile(this.dataPath, JSON.stringify(data, null, 2));
            console.log('Data saved successfully to JSON file');
            return true;
        } catch (error) {
            console.error('Error writing JSON:', error);
            throw error;
        }
    }

    getDefaultData() {
        return {
            personal: {
                name: "John Doe",
                title: "DevOps Cloud Architect",
                email: "john.doe@email.com",
                phone: "+1 234 567 8900",
                location: "San Francisco, CA",
                bio: "Transforming infrastructure into code, orchestrating containers at scale, and building resilient cloud-native solutions.",
                taglines: [
                    "Azure Cloud Engineer",
                    "DevOps Specialist",
                    "Linux System Expert"
                ],
                social: {
                    linkedin: "https://linkedin.com/in/johndoe",
                    github: "https://github.com/johndoe",
                    email: "john.doe@email.com"
                }
            },
            statistics: {
                yearsExperience: "8+",
                projectsCompleted: "50+",
                certifications: "15+",
                uptimeAchieved: "99.9%"
            },
            experience: [],
            skills: {
                cloud: [],
                devops: [],
                programming: [],
                tools: [],
                soft: []
            },
            education: [],
            certifications: [],
            projects: []
        };
    }
}

// ============================================
// SQLITE DATABASE STORAGE
// ============================================
class SqliteStorage {
    constructor() {
        this.db = null;
        this.initDatabase();
    }

    async initDatabase() {
        const Database = require('better-sqlite3');
        this.db = new Database('portfolio.db');

        this.db.exec(`
            CREATE TABLE IF NOT EXISTS portfolio (
                id INTEGER PRIMARY KEY DEFAULT 1,
                data TEXT NOT NULL,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

        const row = this.db.prepare('SELECT * FROM portfolio WHERE id = 1').get();
        if (!row) {
            const defaultData = this.getDefaultData();
            this.db.prepare('INSERT INTO portfolio (id, data) VALUES (1, ?)').run(JSON.stringify(defaultData));
        }

        console.log('SQLite database initialized');
    }

    async read() {
        try {
            const row = this.db.prepare('SELECT data FROM portfolio WHERE id = 1').get();
            return row ? JSON.parse(row.data) : this.getDefaultData();
        } catch (error) {
            console.error('Error reading from database:', error);
            return this.getDefaultData();
        }
    }

    async write(data) {
        try {
            const stmt = this.db.prepare(`
                UPDATE portfolio 
                SET data = ?, updated_at = CURRENT_TIMESTAMP 
                WHERE id = 1
            `);
            stmt.run(JSON.stringify(data));
            console.log('Data saved successfully to SQLite database');
            return true;
        } catch (error) {
            console.error('Error writing to database:', error);
            throw error;
        }
    }

    getDefaultData() {
        return new JsonStorage().getDefaultData();
    }
}

// ============================================
// INITIALIZE STORAGE
// ============================================
let storage;

async function initializeStorage() {
    if (USE_DATABASE) {
        console.log('Using SQLite database for storage');
        try {
            storage = new SqliteStorage();
        } catch (error) {
            console.log('SQLite not available, falling back to JSON storage');
            storage = new JsonStorage();
        }
    } else {
        console.log('Using JSON file for storage');
        storage = new JsonStorage();
    }
}

// ============================================
// MIDDLEWARE
// ============================================
app.use(helmet({
    contentSecurityPolicy: false,
}));
app.use(cors());
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.static('public'));

// ============================================
// AUTHENTICATION ROUTES
// ============================================

// Login endpoint
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password required' });
        }
        
        const passwordHash = crypto.createHash('sha256').update(password).digest('hex');
        
        if (username === ADMIN_USERNAME && passwordHash === ADMIN_PASSWORD_HASH) {
            req.session.authenticated = true;
            req.session.username = username;
            
            console.log(`✅ Admin login successful from IP: ${req.ip}`);
            
            res.json({ 
                success: true, 
                message: 'Login successful',
                redirect: '/#admin'
            });
        } else {
            console.log(`❌ Failed login attempt for username: ${username} from IP: ${req.ip}`);
            res.status(401).json({ 
                error: 'Invalid credentials' 
            });
        }
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
});

// Logout endpoint
app.post('/api/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ error: 'Logout failed' });
        }
        res.json({ success: true, message: 'Logged out successfully' });
    });
});

// Check authentication status
app.get('/api/auth/check', (req, res) => {
    res.json({ 
        authenticated: req.session && req.session.authenticated,
        username: req.session ? req.session.username : null
    });
});

// ============================================
// API ROUTES
// ============================================

// Get portfolio data (public)
app.get('/api/portfolio', async (req, res) => {
    try {
        const data = await storage.read();
        res.json(data);
    } catch (error) {
        console.error('Error reading portfolio data:', error);
        res.status(500).json({ 
            error: 'Failed to load portfolio data',
            message: error.message 
        });
    }
});

// Update portfolio data (requires authentication)
app.post('/api/portfolio', requireAuth, async (req, res) => {
    try {
        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({ 
                error: 'No data provided' 
            });
        }

        const requiredFields = ['personal', 'statistics'];
        for (const field of requiredFields) {
            if (!req.body[field]) {
                return res.status(400).json({ 
                    error: `Missing required field: ${field}` 
                });
            }
        }

        await storage.write(req.body);
        
        res.json({ 
            success: true, 
            message: 'Portfolio updated successfully',
            timestamp: new Date().toISOString()
        });

        console.log('Portfolio updated by:', req.session.username, 'at:', new Date().toISOString());
        
    } catch (error) {
        console.error('Error updating portfolio data:', error);
        res.status(500).json({ 
            error: 'Failed to update portfolio data',
            message: error.message 
        });
    }
});

// Backup endpoint (requires authentication)
app.get('/api/backup', requireAuth, async (req, res) => {
    try {
        const data = await storage.read();
        res.setHeader('Content-Disposition', 'attachment; filename="portfolio-backup.json"');
        res.setHeader('Content-Type', 'application/json');
        res.send(JSON.stringify(data, null, 2));
    } catch (error) {
        res.status(500).json({ error: 'Failed to create backup' });
    }
});

// Restore endpoint (requires authentication)
app.post('/api/restore', requireAuth, async (req, res) => {
    try {
        if (!req.body) {
            return res.status(400).json({ error: 'No backup data provided' });
        }
        
        await storage.write(req.body);
        res.json({ success: true, message: 'Portfolio restored successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to restore backup' });
    }
});

// Contact form endpoint (public)
app.post('/api/contact', async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;
        
        if (!name || !email || !message) {
            return res.status(400).json({ 
                error: 'Name, email, and message are required' 
            });
        }
        
        const timestamp = new Date().toISOString();
        const contactData = {
            timestamp,
            name,
            email,
            subject: subject || 'No subject',
            message,
            ip: req.ip
        };
        
        // Persist locally (best-effort — must never break the request)
        try {
            const contactsPath = path.join(__dirname, 'contacts.json');
            let contacts = [];
            try {
                contacts = JSON.parse(await fs.readFile(contactsPath, 'utf-8'));
            } catch (error) {
                // File doesn't exist yet or is invalid
            }
            if (!Array.isArray(contacts)) contacts = [];
            contacts.push(contactData);
            await fs.writeFile(contactsPath, JSON.stringify(contacts, null, 2));
        } catch (saveError) {
            console.error('⚠️ Could not persist contact locally:', saveError.message);
        }

        console.log('New contact form submission:', { name, email, timestamp });
        
        // Try to send email if SMTP is configured
        if (emailTransporter) {
            try {
                const portfolioData = await storage.read();
                const recipientEmail = process.env.RECIPIENT_EMAIL || portfolioData.personal.email;
                
                const mailOptions = {
                    from: `"${name}" <${process.env.SMTP_USER}>`,
                    to: recipientEmail,
                    replyTo: email,
                    subject: `Portfolio Contact: ${subject || 'New Message'}`,
                    html: `
                        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0;">
                                <h2 style="color: white; margin: 0;">New Portfolio Contact</h2>
                            </div>
                            <div style="background: #f7f7f7; padding: 30px; border-radius: 0 0 10px 10px;">
                                <p style="color: #666; margin-bottom: 20px;">You received a new message from your portfolio website:</p>
                                
                                <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #667eea;">
                                    <p style="margin: 10px 0;"><strong>From:</strong> ${name}</p>
                                    <p style="margin: 10px 0;"><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
                                    <p style="margin: 10px 0;"><strong>Subject:</strong> ${subject || 'No subject'}</p>
                                    <p style="margin: 10px 0;"><strong>Date:</strong> ${new Date(timestamp).toLocaleString()}</p>
                                </div>
                                
                                <div style="background: white; padding: 20px; border-radius: 8px; margin-top: 20px;">
                                    <h3 style="color: #333; margin-top: 0;">Message:</h3>
                                    <p style="color: #666; line-height: 1.6; white-space: pre-wrap;">${message}</p>
                                </div>
                            </div>
                        </div>
                    `,
                    text: `
New Portfolio Contact
=====================
From: ${name}
Email: ${email}
Subject: ${subject || 'No subject'}
Date: ${new Date(timestamp).toLocaleString()}

Message:
${message}
                    `
                };
                
                await emailTransporter.sendMail(mailOptions);
                console.log('✅ Email sent successfully to', recipientEmail);
                
                // Send auto-reply if enabled
                if (process.env.SEND_AUTO_REPLY === 'true') {
                    const autoReplyOptions = {
                        from: `"${portfolioData.personal.name}" <${process.env.SMTP_USER}>`,
                        to: email,
                        subject: 'Thank you for your message',
                        html: `
                            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0;">
                                    <h2 style="color: white; margin: 0;">Thank You for Reaching Out!</h2>
                                </div>
                                <div style="background: #f7f7f7; padding: 30px; border-radius: 0 0 10px 10px;">
                                    <p style="color: #666;">Hi ${name},</p>
                                    <p style="color: #666;">Thank you for contacting me through my portfolio website. I've received your message and will get back to you as soon as possible.</p>
                                    <p style="color: #666;">Best regards,<br>${portfolioData.personal.name}</p>
                                </div>
                            </div>
                        `,
                        text: `Hi ${name},\n\nThank you for contacting me through my portfolio website. I've received your message and will get back to you as soon as possible.\n\nBest regards,\n${portfolioData.personal.name}`
                    };
                    
                    await emailTransporter.sendMail(autoReplyOptions);
                    console.log('✅ Auto-reply sent to', email);
                }
                
            } catch (emailError) {
                console.error('❌ Failed to send email:', emailError);
            }
        } else {
            console.log('📧 SMTP not configured - contact saved locally only');
        }
        
        res.json({ 
            success: true, 
            message: 'Message sent successfully!' 
        });
        
    } catch (error) {
        console.error('Error processing contact form:', error);
        res.status(500).json({ 
            error: 'Failed to send message' 
        });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        storage: USE_DATABASE ? 'sqlite' : 'json',
        emailEnabled: emailTransporter !== null,
        environment: process.env.NODE_ENV || 'development'
    });
});

// Serve admin login page
app.get('/admin-login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin-login.html'));
});

// 404 handler for API routes
app.use('/api/*', (req, res) => {
    res.status(404).json({ 
        error: 'API endpoint not found' 
    });
});

// Serve the main application for all other routes
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Global error handler:', err);
    res.status(500).json({ 
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
    });
});

// ============================================
// SERVER INITIALIZATION
// ============================================
async function initializeServer() {
    await initializeStorage();
    initializeEmailTransporter();

    const directories = [
        path.join(__dirname, 'public'),
        path.join(__dirname, 'public', 'css'),
        path.join(__dirname, 'public', 'js'),
        path.join(__dirname, 'public', 'data'),
        path.join(__dirname, 'public', 'images')
    ];

    for (const dir of directories) {
        try {
            await fs.access(dir);
        } catch {
            await fs.mkdir(dir, { recursive: true });
            console.log(`📁 Created directory: ${dir}`);
        }
    }

    const data = await storage.read();
    if (!data.personal.name) {
        await storage.write(storage.getDefaultData());
        console.log('📄 Initialized with default portfolio data');
    }
}

// Start server
async function startServer() {
    try {
        await initializeServer();
        
        app.listen(PORT, () => {
            console.log('');
            console.log('🚀 Portfolio Server Started Successfully!');
            console.log('==========================================');
            console.log(`📍 Local:    http://localhost:${PORT}`);
            console.log(`🔐 Admin:    http://localhost:${PORT}/admin-login`);
            console.log(`💾 Storage:  ${USE_DATABASE ? 'SQLite Database' : 'JSON File'}`);
            console.log(`📧 Email:    ${emailTransporter ? 'Enabled' : 'Disabled (Configure SMTP in .env)'}`);
            console.log('==========================================');
            console.log('🔒 Security: Admin authentication enabled');
            console.log(`👤 Username: ${ADMIN_USERNAME}`);
            console.log('==========================================');
            console.log('Press CTRL+C to stop the server');
            console.log('');
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}

// Graceful shutdown
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

async function shutdown() {
    console.log('\n🔴 Shutting down gracefully...');
    if (USE_DATABASE && storage && storage.db) {
        storage.db.close();
    }
    process.exit(0);
}

// Start the server
startServer();
