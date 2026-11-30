const asyncHandler = require('express-async-handler');
const Feedback = require('../models/Feedback');

const createFeedback = asyncHandler(async (req, res) => {
  const { name, email, topic, message } = req.body;
  const feedback = await Feedback.create({ name, email, topic, message });
  res.status(201).json({ success: true, data: { id: feedback._id, status: feedback.status } });
});

const listFeedback = asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const query = {};
  if (status) query.status = status;
  if (typeof search === 'string' && search.trim()) {
    const term = search.trim().slice(0, 80);
    query.$or = [
      { name: { $regex: term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } },
      { email: { $regex: term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } },
      { message: { $regex: term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } },
    ];
  }
  const [items, total] = await Promise.all([
    Feedback.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Feedback.countDocuments(query),
  ]);
  res.json({ success: true, data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

const updateFeedback = asyncHandler(async (req, res) => {
  const { status, adminNote } = req.body;
  if (!['new', 'read', 'resolved'].includes(status)) {
    res.status(400);
    throw new Error('Invalid feedback status');
  }
  const feedback = await Feedback.findById(req.params.id);
  if (!feedback) {
    res.status(404);
    throw new Error('Feedback not found');
  }
  feedback.status = status;
  if (typeof adminNote === 'string') feedback.adminNote = adminNote;
  await feedback.save();
  res.json({ success: true, data: feedback });
});

module.exports = { createFeedback, listFeedback, updateFeedback };
