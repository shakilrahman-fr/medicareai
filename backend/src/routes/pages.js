const express = require('express');
const { db } = require('../models/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET / - Get all pages
router.get('/', (req, res) => {
  try {
    const pages = db.prepare('SELECT * FROM pages ORDER BY slug').all();
    res.json(pages);
  } catch (error) {
    console.error('Error fetching pages:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /:slug - Get page by slug
router.get('/:slug', (req, res) => {
  try {
    const { slug } = req.params;
    const page = db.prepare('SELECT * FROM pages WHERE slug = ?').get(slug);

    if (!page) {
      return res.status(404).json({ error: 'Page not found' });
    }

    res.json(page);
  } catch (error) {
    console.error('Error fetching page:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /:slug - Update page (protected)
router.put('/:slug', authenticateToken, (req, res) => {
  try {
    const { slug } = req.params;
    const { title, content, meta_description } = req.body;

    // Check if page exists
    const existingPage = db.prepare('SELECT * FROM pages WHERE slug = ?').get(slug);

    if (!existingPage) {
      return res.status(404).json({ error: 'Page not found' });
    }

    // Build update query dynamically based on provided fields
    const updates = [];
    const values = [];

    if (title !== undefined) {
      updates.push('title = ?');
      values.push(title);
    }
    if (content !== undefined) {
      updates.push('content = ?');
      values.push(content);
    }
    if (meta_description !== undefined) {
      updates.push('meta_description = ?');
      values.push(meta_description);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    // Add updated_at timestamp
    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(slug);

    const query = `UPDATE pages SET ${updates.join(', ')} WHERE slug = ?`;
    db.prepare(query).run(...values);

    // Fetch and return updated page
    const updatedPage = db.prepare('SELECT * FROM pages WHERE slug = ?').get(slug);
    res.json(updatedPage);
  } catch (error) {
    console.error('Error updating page:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
