const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');

const db = new Database(path.join(__dirname, '../../data/database.sqlite'));

// Initialize database tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT DEFAULT 'admin',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS pages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    content TEXT,
    meta_description TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS pricing (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price INTEGER NOT NULL,
    period TEXT DEFAULT 'month',
    features TEXT,
    is_popular INTEGER DEFAULT 0,
    sort_order INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS contact_submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    message TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed initial data if empty
function seedDatabase() {
  // Check if admin exists
  const adminExists = db.prepare('SELECT id FROM users WHERE email = ?').get(process.env.ADMIN_EMAIL || 'admin@aiconsultancy.com');

  if (!adminExists) {
    const password = process.env.ADMIN_PASSWORD || 'admin123';
    const hash = bcrypt.hashSync(password, 10);
    db.prepare('INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)').run(
      process.env.ADMIN_EMAIL || 'admin@aiconsultancy.com',
      hash,
      'admin'
    );
    console.log('Admin user created');
  }

  // Check if pages exist
  const pagesExist = db.prepare('SELECT COUNT(*) as count FROM pages').get();

  if (pagesExist.count === 0) {
    const pages = [
      {
        slug: 'home',
        title: 'AI-Powered Healthcare Communication',
        content: `<h1>Transform Your Practice with Conversational AI</h1>
<p>Our intelligent AI assistants help medical, dental, and healthcare offices streamline patient communication, schedule appointments, and collect preliminary health information - all while maintaining the personal touch your patients expect.</p>
<h2>Why Choose Our AI Solutions?</h2>
<ul>
<li><strong>24/7 Availability</strong> - Your AI assistant never sleeps, ensuring patients can always get help</li>
<li><strong>Intelligent Triage</strong> - Smart symptom collection and preliminary assessment</li>
<li><strong>Seamless Scheduling</strong> - Real-time appointment booking integrated with your calendar</li>
<li><strong>HIPAA Compliant</strong> - Built with healthcare privacy requirements in mind</li>
</ul>`,
        meta_description: 'AI-powered conversational assistants for healthcare practices. Automate scheduling, patient intake, and symptom collection.'
      },
      {
        slug: 'services',
        title: 'Our Services',
        content: `<h1>Comprehensive AI Solutions for Healthcare</h1>
<h2>Appointment Scheduling AI</h2>
<p>Let patients book, reschedule, or cancel appointments through natural conversation. Our AI integrates with your existing calendar system and handles the entire scheduling process.</p>
<h2>Symptom Collection & Triage</h2>
<p>Before appointments, our AI gathers relevant health information through conversational questions. This data is organized and sent to your clinical staff for review.</p>
<h2>Patient Communication</h2>
<p>Handle common inquiries about office hours, insurance, services, and more. Reduce phone call volume while improving patient satisfaction.</p>
<h2>Custom Solutions</h2>
<p>Every practice is unique. We work with you to customize conversation flows, integrate with your systems, and match your practice's voice and tone.</p>`,
        meta_description: 'AI services for healthcare: appointment scheduling, symptom collection, patient communication, and custom solutions.'
      },
      {
        slug: 'contact',
        title: 'Contact Us',
        content: `<h1>Get in Touch</h1>
<p>Ready to transform your practice with AI? We'd love to hear from you. Fill out the form below and one of our healthcare AI specialists will contact you within 24 hours.</p>
<h2>What to Expect</h2>
<ol>
<li>Initial consultation to understand your practice needs</li>
<li>Custom demo tailored to your specialty</li>
<li>Implementation plan and timeline</li>
<li>Ongoing support and optimization</li>
</ol>`,
        meta_description: 'Contact our team to learn how AI can help your healthcare practice.'
      }
    ];

    const insertPage = db.prepare('INSERT INTO pages (slug, title, content, meta_description) VALUES (?, ?, ?, ?)');
    pages.forEach(page => {
      insertPage.run(page.slug, page.title, page.content, page.meta_description);
    });
    console.log('Default pages created');
  }

  // Check if pricing exists
  const pricingExists = db.prepare('SELECT COUNT(*) as count FROM pricing').get();

  if (pricingExists.count === 0) {
    const plans = [
      {
        name: 'Starter',
        price: 500,
        period: 'month',
        features: JSON.stringify([
          '5 incidents per month',
          'Email support',
          'Basic AI features',
          'Standard response time',
          'Single practice location'
        ]),
        is_popular: 0,
        sort_order: 1
      },
      {
        name: 'Professional',
        price: 1000,
        period: 'month',
        features: JSON.stringify([
          '10 incidents per month',
          'Priority email & phone support',
          'Advanced AI features',
          'Custom conversation flows',
          'Up to 3 practice locations',
          'Analytics dashboard'
        ]),
        is_popular: 1,
        sort_order: 2
      },
      {
        name: 'Enterprise',
        price: 3500,
        period: 'month',
        features: JSON.stringify([
          'Unlimited incidents',
          '24/7 dedicated support',
          'Full AI feature suite',
          'Custom integrations',
          'Unlimited locations',
          'Dedicated account manager',
          'SLA guarantee',
          'White-label options'
        ]),
        is_popular: 0,
        sort_order: 3
      }
    ];

    const insertPricing = db.prepare('INSERT INTO pricing (name, price, period, features, is_popular, sort_order) VALUES (?, ?, ?, ?, ?, ?)');
    plans.forEach(plan => {
      insertPricing.run(plan.name, plan.price, plan.period, plan.features, plan.is_popular, plan.sort_order);
    });
    console.log('Default pricing plans created');
  }
}

module.exports = { db, seedDatabase };
