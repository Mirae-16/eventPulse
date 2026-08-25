const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const mongoose = require('mongoose');
const Registration = require('../models/Registration');
const Event = require('../models/Event');

exports.registerForEvent = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { eventId } = req.body;
    const userId = req.user._id;

    const existingReg = await Registration.findOne({ event: eventId, user: userId }).session(session);
    if (existingReg && existingReg.status === 'confirmed') {
      await session.abortTransaction();
      return res.status(400).json({ success: false, message: 'Already registered for this event' });
    }

    const event = await Event.findById(eventId).session(session);
    if (!event) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.registeredCount >= event.capacity) {
      await session.abortTransaction();
      return res.status(400).json({ success: false, message: 'Event capacity reached' });
    }

    if (existingReg && existingReg.status === 'cancelled') {
      existingReg.status = 'confirmed';
      await existingReg.save({ session });
    } else {
      await Registration.create([{ event: eventId, user: userId, status: 'confirmed' }], { session });
    }

    event.registeredCount += 1;
    await event.save({ session });

    await session.commitTransaction();
    res.status(201).json({ success: true, message: 'Successfully registered for event' });
  } catch (error) {
    await session.abortTransaction();
    next(error);
  } finally {
    session.endSession();
  }
};

exports.cancelRegistration = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { eventId } = req.params;
    const userId = req.user._id;

    const registration = await Registration.findOne({ event: eventId, user: userId, status: 'confirmed' }).session(session);
    if (!registration) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: 'Active registration not found' });
    }

    registration.status = 'cancelled';
    await registration.save({ session });

    await Event.findByIdAndUpdate(eventId, { $inc: { registeredCount: -1 } }).session(session);

    await session.commitTransaction();
    res.status(200).json({ success: true, message: 'Registration cancelled' });
  } catch (error) {
    await session.abortTransaction();
    next(error);
  } finally {
    session.endSession();
  }
};