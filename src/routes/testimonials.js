const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const authMiddleware = require('../middleware/auth');

// POST /api/testimonials - public: submit a testimonial
router.post('/', async (req, res) => {
  const { name, email, rating, message } = req.body;

  if (!name || !message || !rating) {
    return res.status(400).json({ error: 'Name, message, and rating are required' });
  }

  if (rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be between 1 and 5' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO testimonials (name, email, rating, message)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [name, email || null, rating, message]
    );
    res.status(201).json({ message: 'Testimonial submitted! Pending approval.', data: result.rows[0] });
  } catch (err) {
    console.error('Testimonial error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/testimonials - public: get approved testimonials
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, rating, message, created_at FROM testimonials WHERE is_approved = TRUE ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Get testimonials error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/testimonials/all - admin: get all testimonials including unapproved
router.get('/all', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM testimonials ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error('Get all testimonials error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PATCH /api/testimonials/:id/approve - admin: approve a testimonial
router.patch('/:id/approve', authMiddleware, async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      'UPDATE testimonials SET is_approved = TRUE WHERE id = $1 RETURNING *',
      [id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Testimonial not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Approve testimonial error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/testimonials/:id - admin: delete a testimonial
router.delete('/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM testimonials WHERE id = $1', [id]);
    res.json({ message: 'Testimonial deleted' });
  } catch (err) {
    console.error('Delete testimonial error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
