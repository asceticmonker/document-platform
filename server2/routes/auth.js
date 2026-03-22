const express = require('express');
const bcrypt = require('bcryptjs');
const dbPromise = require('../models/database');
const { authMiddleware, generateToken } = require('../middleware/auth');

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const db = await dbPromise;
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    const existingUser = db.findOne('users', { username });
    if (existingUser) {
      return res.status(400).json({ error: 'Username already exists' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const user = db.insert('users', {
      username,
      password: hashedPassword,
      role: 'user'
    });

    const token = generateToken(user);
    res.json({ message: 'User registered successfully', token, user: { id: user.id, username: user.username, role: user.role } });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Failed to register user: ' + error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const db = await dbPromise;
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    const user = db.findOne('users', { username });

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isPasswordValid = bcrypt.compareSync(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken(user);
    res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Failed to login: ' + error.message });
  }
});

// Get current user
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const db = await dbPromise;
    const user = db.getById('users', req.user.id);
    if (user) {
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } else {
      res.status(404).json({ error: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to get user' });
  }
});

// Get all users (admin only)
router.get('/users', authMiddleware, async (req, res) => {
  try {
    const db = await dbPromise;
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    const users = db.getAll('users').map(({ password, ...u }) => u);
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get users' });
  }
});

// Update password
router.put('/password', authMiddleware, async (req, res) => {
  try {
    const db = await dbPromise;
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ error: 'Old password and new password are required' });
    }

    const user = db.getById('users', req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify old password
    const isPasswordValid = bcrypt.compareSync(oldPassword, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Old password is incorrect' });
    }

    // Hash new password
    const hashedPassword = bcrypt.hashSync(newPassword, 10);

    // Update password
    db.update('users', req.user.id, { password: hashedPassword });

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update password' });
  }
});

// Update avatar
router.put('/avatar', authMiddleware, async (req, res) => {
  try {
    const db = await dbPromise;
    const { avatar } = req.body;

    if (!avatar) {
      return res.status(400).json({ error: 'Avatar is required' });
    }

    const user = db.getById('users', req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update avatar
    db.update('users', req.user.id, { avatar });

    res.json({ message: 'Avatar updated successfully', avatar });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update avatar' });
  }
});

module.exports = router;
