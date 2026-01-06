require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { seedDatabase } = require('./models/database');

// Import routes
const authRoutes = require('./routes/auth');
const pagesRoutes = require('./routes/pages');
const pricingRoutes = require('./routes/pricing');
const contactRoutes = require('./routes/contact');
const chatRoutes = require('./routes/chat');

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize database and seed data
seedDatabase();

// Middleware
app.use(cors({
  origin: 'http://localhost:4200',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'AI Consultancy Backend API is running' });
});

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/pages', pagesRoutes);
app.use('/api/pricing', pricingRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/chat', chatRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`CORS enabled for: http://localhost:4200`);
  console.log(`\nAvailable endpoints:`);
  console.log(`  GET  /health - Health check`);
  console.log(`  POST /api/auth/login - Login`);
  console.log(`  POST /api/auth/logout - Logout`);
  console.log(`  GET  /api/auth/verify - Verify token`);
  console.log(`  GET  /api/pages - Get all pages`);
  console.log(`  GET  /api/pages/:slug - Get page by slug`);
  console.log(`  PUT  /api/pages/:slug - Update page (protected)`);
  console.log(`  GET  /api/pricing - Get all pricing plans`);
  console.log(`  PUT  /api/pricing/:id - Update pricing plan (protected)`);
  console.log(`  POST /api/contact - Submit contact form`);
  console.log(`  GET  /api/contact - Get all submissions (protected)`);
});

module.exports = app;
