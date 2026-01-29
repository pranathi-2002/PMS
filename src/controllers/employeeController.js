const { PrismaClient } = require('@prisma/client');
const { validationResult } = require('express-validator');

const prisma = new PrismaClient();

// Create employee
const createEmployee = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, department, designation, managerId } = req.body;

    // Check if manager exists if managerId is provided
    if (managerId) {
      const manager = await prisma.employee.findUnique({
        where: { id: managerId }
      });
      if (!manager) {
        return res.status(404).json({ error: 'Manager not found' });
      }
    }

    const employee = await prisma.employee.create({
      data: {
        name,
        email,
        department,
        designation,
        managerId: managerId || null
      }
    });

    res.status(201).json({
      message: 'Employee created successfully',
      data: employee
    });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Email already exists' });
    }
    next(error);
  }
};

// Get all employees
const getEmployees = async (req, res, next) => {
  try {
    const employees = await prisma.employee.findMany({
      include: {
        manager: {
          select: {
            id: true,
            name: true,
            email: true,
            designation: true
          }
        },
        _count: {
          select: {
            employees: true,
            selfReviews: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json({
      message: 'Employees retrieved successfully',
      count: employees.length,
      data: employees
    });
  } catch (error) {
    next(error);
  }
};

// Update employee
const updateEmployee = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { name, email, department, designation, managerId } = req.body;

    // Check if employee exists
    const existingEmployee = await prisma.employee.findUnique({
      where: { id: parseInt(id) }
    });

    if (!existingEmployee) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    // Check if manager exists if managerId is provided
    if (managerId) {
      const manager = await prisma.employee.findUnique({
        where: { id: managerId }
      });
      if (!manager) {
        return res.status(404).json({ error: 'Manager not found' });
      }
      // Prevent self-assignment as manager
      if (parseInt(id) === managerId) {
        return res.status(400).json({ error: 'Employee cannot be their own manager' });
      }
    }

    const employee = await prisma.employee.update({
      where: { id: parseInt(id) },
      data: {
        ...(name && { name }),
        ...(email && { email }),
        ...(department && { department }),
        ...(designation && { designation }),
        ...(managerId !== undefined && { managerId: managerId || null })
      }
    });

    res.json({
      message: 'Employee updated successfully',
      data: employee
    });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Email already exists' });
    }
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Employee not found' });
    }
    next(error);
  }
};

module.exports = {
  createEmployee,
  getEmployees,
  updateEmployee
};
