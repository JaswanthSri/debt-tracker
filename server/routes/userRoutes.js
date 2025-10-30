// routes/userRoutes.js
const express = require('express');
const router = express.Router();

// Example simple route
router.get('/', (req, res) => {
  res.json({ message: 'User routes working' });
});

// Example route to get a single user (placeholder)
router.get('/:id', (req, res) => {
  res.json({ id: req.params.id, name: 'Placeholder User' });
});

module.exports = router;
