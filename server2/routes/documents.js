const express = require('express');
const dbPromise = require('../models/database');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Get all documents
router.get('/', authMiddleware, async (req, res) => {
  try {
    const db = await dbPromise;
    const { category, tag, type } = req.query;
    let documents = db.getAll('documents');

    if (category) {
      documents = documents.filter(d => d.category === category);
    }
    if (tag) {
      documents = documents.filter(d => d.tags?.includes(tag));
    }
    if (type) {
      documents = documents.filter(d => d.type === type);
    }

    // Join with users to get author_name
    documents = documents.map(d => {
      const author = db.getById('users', d.author_id);
      return { ...d, author_name: author?.username || 'Unknown' };
    });

    // Sort by updated_at descending
    documents.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));

    res.json(documents);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch documents' });
  }
});

// Get single document
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const db = await dbPromise;
    const document = db.getById('documents', req.params.id);
    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    const author = db.getById('users', document.author_id);
    res.json({ ...document, author_name: author?.username || 'Unknown' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch document' });
  }
});

// Create document
router.post('/', authMiddleware, async (req, res) => {
  try {
    const db = await dbPromise;
    const { title, content, type, category, tags } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const document = db.insert('documents', {
      title,
      content: content || '',
      type: type || 'rich-text',
      category: category || '',
      tags: tags || '',
      author_id: req.user.id
    });

    res.status(201).json(document);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create document' });
  }
});

// Update document
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const db = await dbPromise;
    const { title, content, type, category, tags } = req.body;
    const document = db.getById('documents', req.params.id);

    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Check permission (author or admin can edit)
    if (document.author_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Permission denied' });
    }

    const updated = db.update('documents', req.params.id, {
      title: title || document.title,
      content: content !== undefined ? content : document.content,
      type: type || document.type,
      category: category !== undefined ? category : document.category,
      tags: tags !== undefined ? tags : document.tags,
      updated_at: new Date().toISOString()
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update document' });
  }
});

// Delete document
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const db = await dbPromise;
    const document = db.getById('documents', req.params.id);

    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Check permission (author or admin can delete)
    if (document.author_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Permission denied' });
    }

    db.delete('documents', req.params.id);
    res.json({ message: 'Document deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete document' });
  }
});

// Get categories
router.get('/meta/categories', authMiddleware, async (req, res) => {
  try {
    const db = await dbPromise;
    const documents = db.getAll('documents');
    const categories = [...new Set(documents.map(d => d.category).filter(c => c))];
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// Get category statistics
router.get('/meta/categories/stats', authMiddleware, async (req, res) => {
  try {
    const db = await dbPromise;
    const documents = db.getAll('documents');
    const stats = {};

    documents.forEach(doc => {
      if (doc.category) {
        stats[doc.category] = (stats[doc.category] || 0) + 1;
      }
    });

    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch category stats' });
  }
});

module.exports = router;
