const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    subject: { type: String },
    dueDate: { type: Date },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    completed: { type: Boolean, default: false },
    type: { type: String, enum: ['task', 'exam', 'class'], default: 'task' },
    dayOfWeek: { type: String },
    startTime: { type: String },
    endTime: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Task', taskSchema);
