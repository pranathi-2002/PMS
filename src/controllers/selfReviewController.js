const { PrismaClient } = require('@prisma/client');
const { validationResult } = require('express-validator');

const prisma = new PrismaClient();

// Create self review
const createSelfReview = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { employeeId, reviewCycle, strengths, weaknesses, goals, overallRating } = req.body;

    // Check if employee exists
    const employee = await prisma.employee.findUnique({
      where: { id: employeeId }
    });

    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    // Validate overallRating if provided
    if (overallRating !== undefined && (overallRating < 0 || overallRating > 5)) {
      return res.status(400).json({ error: 'Overall rating must be between 0 and 5' });
    }

    const selfReview = await prisma.selfReview.create({
      data: {
        employeeId,
        reviewCycle,
        strengths: strengths || null,
        weaknesses: weaknesses || null,
        goals: goals || null,
        overallRating: overallRating || null
      },
      include: {
        employee: {
          select: {
            id: true,
            name: true,
            email: true,
            department: true,
            designation: true
          }
        }
      }
    });

    res.status(201).json({
      message: 'Self review created successfully',
      data: selfReview
    });
  } catch (error) {
    next(error);
  }
};

// Get self reviews by employee ID
const getSelfReviewsByEmployee = async (req, res, next) => {
  try {
    const { employeeId } = req.params;

    // Check if employee exists
    const employee = await prisma.employee.findUnique({
      where: { id: parseInt(employeeId) }
    });

    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    const selfReviews = await prisma.selfReview.findMany({
      where: {
        employeeId: parseInt(employeeId)
      },
      include: {
        employee: {
          select: {
            id: true,
            name: true,
            email: true,
            department: true,
            designation: true
          }
        },
        managerReview: {
          include: {
            manager: {
              select: {
                id: true,
                name: true,
                email: true,
                designation: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json({
      message: 'Self reviews retrieved successfully',
      count: selfReviews.length,
      data: selfReviews
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createSelfReview,
  getSelfReviewsByEmployee
};
