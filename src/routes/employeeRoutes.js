const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  createEmployee,
  getEmployees,
  updateEmployee
} = require('../controllers/employeeController');

// Validation rules
const employeeValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('department').trim().notEmpty().withMessage('Department is required'),
  body('designation').trim().notEmpty().withMessage('Designation is required'),
  body('managerId').optional().isInt({ min: 1 }).withMessage('Manager ID must be a positive integer')
];

const updateEmployeeValidation = [
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  body('email').optional().isEmail().withMessage('Valid email is required'),
  body('department').optional().trim().notEmpty().withMessage('Department cannot be empty'),
  body('designation').optional().trim().notEmpty().withMessage('Designation cannot be empty'),
  body('managerId').optional().isInt({ min: 1 }).withMessage('Manager ID must be a positive integer')
];

// Routes
router.post('/', employeeValidation, createEmployee);
router.get('/', getEmployees);
router.put('/:id', updateEmployeeValidation, updateEmployee);

module.exports = router;
