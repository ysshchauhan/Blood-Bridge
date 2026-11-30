const Comment = require("../models/commentModel");

// @desc    Add a new comment/contact form submission
// @route   POST /api/comments
// @access  Public
const addComment = async (req, res, next) => {
    try {
        const { name, email, phone, reason, message } = req.body;

        if (!name || !email || !reason || !message) {
            res.status(400);
            return next(new Error("Please add all required fields"));
        }

        const comment = await Comment.create({
            name,
            email,
            phone,
            reason,
            message,
        });

        res.status(201).json(comment);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    addComment,
};
