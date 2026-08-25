const express = require('express');
const { body } = require('express-validator');
const { createEvent, getEvents } = require('../controllers/eventController');
const { validate } = require('../middleware/validationMiddleware');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getEvents);

router.post(
  '/',
  requireAuth,
  requireRole('admin'),
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('category').isMongoId().withMessage('Valid category ID is required'),
    body('city').notEmpty().withMessage('City is required'),
    body('date').isISO8601().withMessage('Valid date is required'),
    body('capacity').isInt({ min: 1 }).withMessage('Capacity must be at least 1'),
    validate,
  ],
  createEvent
);

module.exports = router;