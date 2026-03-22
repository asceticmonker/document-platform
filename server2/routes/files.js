const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const dbPromise = require('../models/database');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Configure multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    cb(null, true);
  }
});

// Get all files
router.get('/', authMiddleware, async (req, res) => {
  try {
    const db = await dbPromise;
    const { folder, category } = req.query;
    let files = db.getAll('files');

    if (folder !== undefined) {
      files = files.filter(f => (f.folder || '/') === (folder || '/'));
    }

    // Filter by category if provided
    if (category) {
      files = files.filter(f => f.category === category);
    }

    // Join with users to get uploader_name
    files = files.map(f => {
      const uploader = db.getById('users', f.uploaded_by);
      return { ...f, uploader_name: uploader?.username || 'Unknown' };
    });

    files.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    res.json(files);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch files' });
  }
});

// Get single file
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const db = await dbPromise;
    const file = db.getById('files', req.params.id);
    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    const uploader = db.getById('users', file.uploaded_by);
    res.json({ ...file, uploader_name: uploader?.username || 'Unknown' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch file' });
  }
});

// Download file
router.get('/:id/download', authMiddleware, async (req, res) => {
  try {
    const db = await dbPromise;
    const file = db.getById('files', req.params.id);

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    const filePath = path.join(__dirname, '..', 'uploads', file.filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found on disk' });
    }

    res.download(filePath, file.originalname);
  } catch (error) {
    res.status(500).json({ error: 'Failed to download file' });
  }
});

// Upload file
router.post('/upload', authMiddleware, upload.single('file'), async (req, res) => {
  try {
    const db = await dbPromise;
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { folder, category } = req.body;

    // Handle UTF-8 filename encoding
    let originalname = req.file.originalname;
    try {
      // Try to decode if the filename is URL encoded
      originalname = decodeURIComponent(escape(originalname));
    } catch (e) {
      // If decoding fails, use as is
    }

    const file = db.insert('files', {
      filename: req.file.filename,
      originalname: originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      folder: folder || '/',
      category: category || null,
      uploaded_by: req.user.id
    });

    res.status(201).json(file);
  } catch (error) {
    res.status(500).json({ error: 'Failed to upload file' });
  }
});

// Delete file
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const db = await dbPromise;
    const file = db.getById('files', req.params.id);

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    // Check permission
    if (file.uploaded_by !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Permission denied' });
    }

    // Delete from disk
    const filePath = path.join(__dirname, '..', 'uploads', file.filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete from database
    db.delete('files', req.params.id);
    res.json({ message: 'File deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete file' });
  }
});

// Get folders
router.get('/folders/list', authMiddleware, async (req, res) => {
  try {
    const db = await dbPromise;
    const folders = db.getAll('folders');
    res.json(folders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch folders' });
  }
});

// Create folder
router.post('/folders', authMiddleware, async (req, res) => {
  try {
    const db = await dbPromise;
    const { name, parent_id } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Folder name is required' });
    }

    const folder = db.insert('folders', {
      name,
      parent_id: parent_id || null
    });

    res.status(201).json(folder);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create folder' });
  }
});

// Get category list
router.get('/categories', authMiddleware, async (req, res) => {
  try {
    const categories = [
      { name: '运营资料', count: 0 },
      { name: '图片素材', count: 0 },
      { name: '视频资源', count: 0 },
      { name: '合同模板', count: 0 },
      { name: '培训资料', count: 0 },
      { name: '其他', count: 0 }
    ];
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// Get category statistics
router.get('/categories/stats', authMiddleware, async (req, res) => {
  try {
    const db = await dbPromise;
    const files = db.getAll('files');
    const stats = {};

    files.forEach(file => {
      if (file.category) {
        stats[file.category] = (stats[file.category] || 0) + 1;
      }
    });

    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch category stats' });
  }
});

module.exports = router;
