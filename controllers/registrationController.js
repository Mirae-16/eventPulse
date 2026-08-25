const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

exports.register = asyncHandler(async (req, res, next) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return next(new AppError('Email is already registered', 400));
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role: 'user',
  });

  const token = jwt.sign(
    { userId: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.status(201).json({
    status: 'success',
    token,
    data: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
});

async function registerForEvent(req, res) {
  const userId  = req.user.id;
  const eventId = req.body.event;

  const event = await Event.findById(eventId);
  if (!event) {
    return res.status(404).json({ message: 'Event not found' });
  }

  const existing = await Registration.findOne({
    event: eventId,
    attendee: userId
  });
  if (existing) {
    return res.status(400).json({ message: 'You are already registered for this event' });
  }

  const currentCount = await Registration.countDocuments({ event: eventId });
  if (currentCount >= event.capacity) {
    return res.status(400).json({ message: 'This event is full' });
  }

  const registration = await Registration.create({
    event: eventId,
    attendee: userId
  });

  res.status(201).json(registration);
}

async function getMyRegistrations(req, res) {
  const userId = req.user.id;

  const registrations = await Registration
    .find({ attendee: userId })
    .populate('event');

  res.status(200).json(registrations);
}

async function cancelRegistration(req, res) {
  const userId = req.user.id;
  const registrationId = req.params.id;

  const registration = await Registration.findById(registrationId);
  if (!registration) {
    return res.status(404).json({ message: 'Registration not found' });
  }

  if (registration.attendee.toString() !== userId) {
    return res.status(403).json({ message: 'You can only cancel your own registration' });
  }

  await registration.deleteOne();

  res.status(200).json({ message: 'Registration cancelled successfully' });
}

const currentCount = await Registration.countDocuments({ event: eventId });

if (currentCount >= event.capacity) {
  return res.status(400).json({ message: 'This event is full' });
}

const existing = await Registration.findOne({
  event: eventId,
  attendee: userId
});

if (existing) {
  return res.status(400).json({ message: 'You are already registered for this event' });
}