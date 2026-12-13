const express = require('express');
const Project = require('../models/Project');

const router = express.Router();

router.get('/', async (req, res) => {
    try {
        res.status(200).json(await Project.find());
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ message: 'პროექტი ვერ მოიძებნა' });
        res.status(200).json(project);
    } catch (err) {
        res.status(400).json({ message: 'არასწორი ID' });
    }
});

router.post('/', async (req, res) => {
    const { name, description } = req.body;
    if (!name || !description) {
        return res.status(400).json({ message: 'ყველა ველი (name, description) სავალდებულოა' });
    }
    try {
        const created = await Project.create({ name, description });
        res.status(201).json(created);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.put('/:id', async (req, res) => {
    const { name, description } = req.body;
    if (!name || !description) {
        return res.status(400).json({ message: 'ყველა ველი (name, description) სავალდებულოა' });
    }
    try {
        const updated = await Project.findByIdAndUpdate(
            req.params.id,
            { name, description },
            { new: true, runValidators: true }
        );
        if (!updated) return res.status(404).json({ message: 'პროექტი ვერ მოიძებნა' });
        res.status(200).json(updated);
    } catch (err) {
        res.status(400).json({ message: 'არასწორი ID ან მონაცემი' });
    }
});

router.patch('/:id', async (req, res) => {
    try {
        const updated = await Project.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true }
        );
        if (!updated) return res.status(404).json({ message: 'პროექტი ვერ მოიძებნა' });
        res.status(200).json(updated);
    } catch (err) {
        res.status(400).json({ message: 'არასწორი ID ან მონაცემი' });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const deleted = await Project.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ message: 'პროექტი ვერ მოიძებნა' });
        res.status(200).json({ message: 'პროექტი წაიშალა', project: deleted });
    } catch (err) {
        res.status(400).json({ message: 'არასწორი ID' });
    }
});

module.exports = router;
