const express = require('express');
const { db } = require('../models/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// POST / - Submit contact form
router.post('/', (req, res) => {
  try {
    const { name, email, phone, message } = req.body;

    // Validate required fields
    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    // Insert contact submission
    const result = db.prepare(
      'INSERT INTO contact_submissions (name, email, phone, message) VALUES (?, ?, ?, ?)'
    ).run(name, email, phone || null, message || null);

    // Fetch the created submission
    const submission = db.prepare('SELECT * FROM contact_submissions WHERE id = ?').get(result.lastInsertRowid);

    res.status(201).json({
      message: 'Contact form submitted successfully',
      submission
    });
  } catch (error) {
    console.error('Error submitting contact form:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET / - Get all contact submissions (protected)
router.get('/', authenticateToken, (req, res) => {
  try {
    const submissions = db.prepare(
      'SELECT * FROM contact_submissions ORDER BY created_at DESC'
    ).all();

    res.json(submissions);
  } catch (error) {
    console.error('Error fetching contact submissions:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
