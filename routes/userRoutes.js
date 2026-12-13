const express = require('express');
const User = require('../models/User');

const router = express.Router();

router.get('/', async (req, res) => {
    try {
        res.status(200).json(await User.find());
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'მომხმარებელი ვერ მოიძებნა' });
        res.status(200).json(user);
    } catch (err) {
        res.status(400).json({ message: 'არასწორი ID' });
    }
});

router.post('/', async (req, res) => {
    const { name, age, position } = req.body || {};
    if (
        typeof name !== 'string' || name.trim() === '' ||
        typeof age !== 'number' || !Number.isFinite(age) || age < 0 ||
        typeof position !== 'string' || position.trim() === ''
    ) {
        return res.status(400).json({
            message: 'name და position უნდა იყოს არაცარიელი ტექსტი, age კი — არაუარყოფითი რიცხვი'
        });
    }
    try {
        const created = await User.create({ name: name.trim(), age, position: position.trim() });
        res.status(201).json(created);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.put('/:id', async (req, res) => {
    const { name, age, position } = req.body;
    if (!name || age === undefined || !position) {
        return res.status(400).json({ message: 'ყველა ველი (name, age, position) სავალდებულოა' });
    }
    try {
        const updated = await User.findByIdAndUpdate(
            req.params.id,
            { name, age, position },
            { new: true, runValidators: true }
        );
        if (!updated) return res.status(404).json({ message: 'მომხმარებელი ვერ მოიძებნა' });
        res.status(200).json(updated);
    } catch (err) {
        res.status(400).json({ message: 'არასწორი ID ან მონაცემი' });
    }
});

router.patch('/:id', async (req, res) => {
    try {
        const updated = await User.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true }
        );
        if (!updated) return res.status(404).json({ message: 'მომხმარებელი ვერ მოიძებნა' });
        res.status(200).json(updated);
    } catch (err) {
        res.status(400).json({ message: 'არასწორი ID ან მონაცემი' });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const deleted = await User.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ message: 'მომხმარებელი ვერ მოიძებნა' });
        res.status(200).json({ message: 'მომხმარებელი წაიშალა', user: deleted });
    } catch (err) {
        res.status(400).json({ message: 'არასწორი ID' });
    }
});

module.exports = router;
