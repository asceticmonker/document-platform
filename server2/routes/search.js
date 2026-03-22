const express = require('express');
const dbPromise = require('../models/database');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Search documents and files
router.get('/', authMiddleware, async (req, res) => {
  try {
    const db = await dbPromise;
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const searchTerm = q.toLowerCase();

    // Search documents
    const documents = db.getAll('documents').filter(d =>
      d.title?.toLowerCase().includes(searchTerm) ||
      d.content?.toLowerCase().includes(searchTerm) ||
      d.tags?.toLowerCase().includes(searchTerm)
    ).map(d => {
      const author = db.getById('users', d.author_id);
      return { ...d, author_name: author?.username || 'Unknown', type: 'document' };
    });

    // Search files
    const files = db.getAll('files').filter(f =>
      f.originalname?.toLowerCase().includes(searchTerm)
    ).map(f => {
      const uploader = db.getById('users', f.uploaded_by);
      return { ...f, uploader_name: uploader?.username || 'Unknown', type: 'file' };
    });

    res.json({
      documents,
      files,
      total: documents.length + files.length
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to search' });
  }
});

module.exports = router;
