const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  createManagerReview,
  getManagerReviewsByManager
} = require('../controllers/managerReviewController');

// Validation rules
const managerReviewValidation = [
  body('selfReviewId').isInt({ min: 1 }).withMessage('Self review ID must be a positive integer'),
  body('managerId').isInt({ min: 1 }).withMessage('Manager ID must be a positive integer'),
  body('managerComments').optional().trim(),
  body('finalRating').optional().isFloat({ min: 0, max: 5 }).withMessage('Final rating must be between 0 and 5')
];

// Routes
router.post('/', managerReviewValidation, createManagerReview);
router.get('/:managerId', getManagerReviewsByManager);

module.exports = router;
