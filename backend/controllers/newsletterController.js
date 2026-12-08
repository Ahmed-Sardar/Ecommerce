import asyncHandler from 'express-async-handler';
import Newsletter from '../models/newsletterModel.js';

// @desc    Subscribe an email address to the LuxeStore edit
// @route   POST /api/newsletter
// @access  Public
const subscribeToNewsletter = asyncHandler(async (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();

    if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        res.status(400);
        throw new Error('Please enter a valid email address');
    }

    const existing = await Newsletter.findOne({ email });
    if (existing) {
        res.status(200).json({ message: 'You are already on the list.' });
        return;
    }

    try {
        await Newsletter.create({ email });
        res.status(201).json({ message: 'Welcome to the list. Look out for the next edit.' });
    } catch (error) {
        if (error?.code === 11000) {
            res.status(200).json({ message: 'You are already on the list.' });
            return;
        }
        throw error;
    }
});

export { subscribeToNewsletter };
