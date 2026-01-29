const { PrismaClient } = require('@prisma/client');
const { validationResult } = require('express-validator');

const prisma = new PrismaClient();

// Create manager review
const createManagerReview = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { selfReviewId, managerId, managerComments, finalRating } = req.body;

    // Check if self review exists
    const selfReview = await prisma.selfReview.findUnique({
      where: { id: selfReviewId },
      include: {
        employee: true
      }
    });

    if (!selfReview) {
      return res.status(404).json({ error: 'Self review not found' });
    }

    // Check if manager exists
    const manager = await prisma.employee.findUnique({
      where: { id: managerId }
    });

    if (!manager) {
      return res.status(404).json({ error: 'Manager not found' });
    }

    // Check if manager review already exists for this self review
    const existingManagerReview = await prisma.managerReview.findUnique({
      where: { selfReviewId }
    });

    if (existingManagerReview) {
      return res.status(409).json({ error: 'Manager review already exists for this self review' });
    }

    // Validate finalRating if provided
    if (finalRating !== undefined && (finalRating < 0 || finalRating > 5)) {
      return res.status(400).json({ error: 'Final rating must be between 0 and 5' });
    }

    const managerReview = await prisma.managerReview.create({
      data: {
        selfReviewId,
        managerId,
        managerComments: managerComments || null,
        finalRating: finalRating || null
      },
      include: {
        selfReview: {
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
        },
        manager: {
          select: {
            id: true,
            name: true,
            email: true,
            designation: true
          }
        }
      }
    });

    res.status(201).json({
      message: 'Manager review created successfully',
      data: managerReview
    });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Manager review already exists for this self review' });
    }
    next(error);
  }
};

// Get manager reviews by manager ID
const getManagerReviewsByManager = async (req, res, next) => {
  try {
    const { managerId } = req.params;

    // Check if manager exists
    const manager = await prisma.employee.findUnique({
      where: { id: parseInt(managerId) }
    });

    if (!manager) {
      return res.status(404).json({ error: 'Manager not found' });
    }

    const managerReviews = await prisma.managerReview.findMany({
      where: {
        managerId: parseInt(managerId)
      },
      include: {
        selfReview: {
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
        },
        manager: {
          select: {
            id: true,
            name: true,
            email: true,
            designation: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json({
      message: 'Manager reviews retrieved successfully',
      count: managerReviews.length,
      data: managerReviews
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createManagerReview,
  getManagerReviewsByManager
};
