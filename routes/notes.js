const express = require('express');
const mongoose = require('mongoose');
const Note = require('../models/Note');
const bus = require('../events/bus');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate); // every notes route is protected

// Load a note and make sure the caller owns it (admins may access any)
async function loadNote(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid note id' });
  const note = await Note.findById(req.params.id);
  if (!note) return res.status(404).json({ message: 'Note not found' });
  if (note.owner.toString() !== req.user.id && req.user.role !== 'admin')
    return res.status(403).json({ message: 'Forbidden: not your note' });
  req.note = note;
  next();
}

// Create
router.post('/', async (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) return res.status(400).json({ message: 'title and content are required' });
  const note = await Note.create({ title, content, owner: req.user.id });
  bus.emit('note:created', note);
  res.status(201).json(note);
});

// Read all (own notes; admin can pass ?all=true)
router.get('/', async (req, res) => {
  const filter = req.user.role === 'admin' && req.query.all === 'true' ? {} : { owner: req.user.id };
  res.json(await Note.find(filter).sort({ createdAt: 1 }));
});

// Read one
router.get('/:id', loadNote, (req, res) => res.json(req.note));

// Update
router.put('/:id', loadNote, async (req, res) => {
  const { title, content } = req.body;
  if (title !== undefined) req.note.title = title;
  if (content !== undefined) req.note.content = content;
  await req.note.save();
  res.json(req.note);
});

// Delete
router.delete('/:id', loadNote, async (req, res) => {
  await req.note.deleteOne();
  bus.emit('note:deleted', req.note);
  res.json({ message: 'Note deleted' });
});

module.exports = router;
