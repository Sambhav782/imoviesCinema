import { Router } from 'express';
import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import { Booking, Notification, Payment, Seat, Show } from '../models/index.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.use(protect);

router.get('/mine', asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate({
      path: 'show',
      populate: [
        { path: 'movie', select: 'title poster' },
        { path: 'theatre', select: 'name city' },
      ],
    })
    .sort({ createdAt: -1 });

  res.json({ bookings });
}));

router.post('/hold', asyncHandler(async (req, res) => {
  const { showId, seatCodes } = req.body;

  if (
    !showId ||
    !Array.isArray(seatCodes) ||
    !seatCodes.length ||
    seatCodes.length > 10 ||
    new Set(seatCodes).size !== seatCodes.length
  ) {
    return res.status(400).json({ message: 'Select between 1 and 10 unique seats' });
  }

  const show = await Show.findOne({
    _id: showId,
    status: 'scheduled',
    startsAt: { $gt: new Date() },
  });
  if (!show) return res.status(404).json({ message: 'Show unavailable' });

  // Holds last five minutes; only available seats or expired holds can be claimed.
  const expires = new Date(Date.now() + 5 * 60 * 1000);
  const result = await Seat.updateMany(
    {
      show: showId,
      code: { $in: seatCodes },
      $or: [
        { status: 'available' },
        { status: 'held', holdExpiresAt: { $lte: new Date() } },
      ],
    },
    {
      $set: {
        status: 'held',
        holdBy: req.user._id,
        holdExpiresAt: expires,
      },
    },
  );

  if (result.modifiedCount !== seatCodes.length) {
    // Roll back any partial holds made by this request when at least one seat was unavailable.
    await Seat.updateMany(
      {
        show: showId,
        holdBy: req.user._id,
        code: { $in: seatCodes },
        status: 'held',
      },
      { $set: { status: 'available', holdBy: null, holdExpiresAt: null } },
    );
    return res.status(409).json({
      message: 'One or more seats are no longer available. Refresh and try again.',
    });
  }

  req.app.get('io').to(showId).emit('seats:updated', {
    showId,
    seatCodes,
    status: 'held',
  });
  res.json({ showId, seatCodes, expiresAt: expires });
}));

router.post('/', asyncHandler(async (req, res) => {
  const { showId, seatCodes } = req.body;

  if (!showId || !Array.isArray(seatCodes) || !seatCodes.length || seatCodes.length > 10) {
    return res.status(400).json({ message: 'Invalid booking request' });
  }

  const show = await Show.findOne({
    _id: showId,
    status: 'scheduled',
    startsAt: { $gt: new Date() },
  });
  if (!show) return res.status(404).json({ message: 'Show unavailable' });

  const seats = await Seat.find({
    show: showId,
    code: { $in: seatCodes },
    status: 'held',
    holdBy: req.user._id,
    holdExpiresAt: { $gt: new Date() },
  });

  if (seats.length !== seatCodes.length) {
    return res.status(409).json({ message: 'Your seat hold expired. Select seats again.' });
  }

  const amount = show.price * seats.length;
  const booking = await Booking.create({
    reference: `IMV-${randomBytes(4).toString('hex').toUpperCase()}`,
    user: req.user._id,
    show: showId,
    seats: seats.map((seat) => seat._id),
    seatCodes,
    amount,
    status: 'pending',
  });

  // Mock provider: this records a simulated success and does not charge a real payment method.
  const payment = await Payment.create({
    booking: booking._id,
    amount,
    providerReference: `MOCK-${booking.reference}`,
    status: 'success',
  });

  booking.status = 'confirmed';
  booking.paymentStatus = 'paid';
  await booking.save();

  await Seat.updateMany(
    { _id: { $in: seats.map((seat) => seat._id) }, status: 'held', holdBy: req.user._id },
    { $set: { status: 'booked', holdBy: null, holdExpiresAt: null } },
  );

  await Notification.create({
    user: req.user._id,
    title: 'Booking confirmed',
    message: `Your booking ${booking.reference} is confirmed.`,
  });

  req.app.get('io').to(showId).emit('seats:updated', {
    showId,
    seatCodes,
    status: 'booked',
  });

  res.status(201).json({
    booking,
    payment,
    message: 'Booking confirmed (mock payment)',
  });
}));

router.post('/:id/cancel', asyncHandler(async (req, res) => {
  const booking = await Booking.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  if (booking.status !== 'confirmed') {
    return res.status(400).json({ message: 'Only confirmed bookings can be cancelled' });
  }

  const show = await Show.findById(booking.show);
  if (!show || show.startsAt <= new Date(Date.now() + 2 * 60 * 60 * 1000)) {
    return res.status(400).json({
      message: 'Bookings can only be cancelled at least 2 hours before the show',
    });
  }

  booking.status = 'cancelled';
  booking.paymentStatus = 'refunded';
  booking.cancelledAt = new Date();
  await booking.save();

  await Seat.updateMany(
    { _id: { $in: booking.seats } },
    { $set: { status: 'available', holdBy: null, holdExpiresAt: null } },
  );
  await Payment.updateMany(
    { booking: booking._id },
    { $set: { status: 'refunded' } },
  );

  req.app.get('io').to(String(booking.show)).emit('seats:updated', {
    showId: String(booking.show),
    seatCodes: booking.seatCodes,
    status: 'available',
  });

  res.json({ booking, message: 'Booking cancelled. Mock refund recorded.' });
}));

export default router;
