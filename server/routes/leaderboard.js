const express = require('express');
const router = express.Router();
const User = require('../models/User');
const verifyToken = require('../middleware/verifyToken');

router.use(verifyToken);

// GET /api/leaderboard
router.get('/', async (req, res) => {
  try {
    const users = await User.find({ isActive: true })
      .select('name studyHoursThisWeek')
      .sort({ studyHoursThisWeek: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
