const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  createSelfReview,
  getSelfReviewsByEmployee
} = require('../controllers/selfReviewController');

// Validation rules
const selfReviewValidation = [
  body('employeeId').isInt({ min: 1 }).withMessage('Employee ID must be a positive integer'),
  body('reviewCycle').trim().notEmpty().withMessage('Review cycle is required'),
  body('strengths').optional().trim(),
  body('weaknesses').optional().trim(),
  body('goals').optional().trim(),
  body('overallRating').optional().isFloat({ min: 0, max: 5 }).withMessage('Overall rating must be between 0 and 5')
];

// Routes
router.post('/', selfReviewValidation, createSelfReview);
router.get('/:employeeId', getSelfReviewsByEmployee);

module.exports = router;
