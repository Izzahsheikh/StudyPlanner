const express = require('express');
const router = express.Router();
const FocusSession = require('../models/FocusSession');
const User = require('../models/User');
const verifyToken = require('../middleware/verifyToken');

router.use(verifyToken);

// POST /api/focus  — save completed focus session
router.post('/', async (req, res) => {
  try {
    const { duration, method } = req.body;

    const session = new FocusSession({
      userId: req.user.id,
      duration,
      method,
    });
    await session.save();

    // Increment user's study hours (duration is in minutes → convert to hours)
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { studyHoursThisWeek: duration / 60 },
    });

    res.status(201).json(session);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/focus  — all sessions for current user
router.get('/', async (req, res) => {
  try {
    const sessions = await FocusSession.find({ userId: req.user.id }).sort({ date: -1 });
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
