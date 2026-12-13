const express = require('express');
const Task = require('../models/Task');

const router = express.Router();

router.get('/', async (req, res) => {
    try {
        res.status(200).json(await Task.find());
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ message: 'დავალება ვერ მოიძებნა' });
        res.status(200).json(task);
    } catch (err) {
        res.status(400).json({ message: 'არასწორი ID' });
    }
});

router.post('/', async (req, res) => {
    const { title, description, completed } = req.body;
    if (!title || !description) {
        return res.status(400).json({ message: 'ყველა ველი (title, description) სავალდებულოა' });
    }
    try {
        const created = await Task.create({
            title,
            description,
            completed: completed === true
        });
        res.status(201).json(created);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.put('/:id', async (req, res) => {
    const { title, description, completed } = req.body;
    if (!title || !description || completed === undefined) {
        return res.status(400).json({ message: 'ყველა ველი (title, description, completed) სავალდებულოა' });
    }
    try {
        const updated = await Task.findByIdAndUpdate(
            req.params.id,
            { title, description, completed },
            { new: true, runValidators: true }
        );
        if (!updated) return res.status(404).json({ message: 'დავალება ვერ მოიძებნა' });
        res.status(200).json(updated);
    } catch (err) {
        res.status(400).json({ message: 'არასწორი ID ან მონაცემი' });
    }
});

router.patch('/:id', async (req, res) => {
    try {
        const updated = await Task.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true }
        );
        if (!updated) return res.status(404).json({ message: 'დავალება ვერ მოიძებნა' });
        res.status(200).json(updated);
    } catch (err) {
        res.status(400).json({ message: 'არასწორი ID ან მონაცემი' });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const deleted = await Task.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ message: 'დავალება ვერ მოიძებნა' });
        res.status(200).json({ message: 'დავალება წაიშალა', task: deleted });
    } catch (err) {
        res.status(400).json({ message: 'არასწორი ID' });
    }
});

module.exports = router;
