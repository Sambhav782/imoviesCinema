import { Router } from 'express';
import { Movie, Theatre, Show, Seat, Booking, User } from '../models/index.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.use(protect, adminOnly);
router.get('/stats', asyncHandler(async (req, res) => {
  const [movies, shows, bookings, users, revenue] = await Promise.all([
    Movie.countDocuments(), Show.countDocuments(), Booking.countDocuments({ status: 'confirmed' }),
    User.countDocuments({ role: 'customer' }), Booking.aggregate([{ $match: { status: 'confirmed' } }, { $group: { _id: null, total: { $sum: '$amount' } } }])
  ]);
  res.json({ movies, shows, bookings, users, revenue: revenue[0]?.total || 0 });
}));
router.post('/movies', asyncHandler(async (req, res) => res.status(201).json({ movie: await Movie.create(req.body) })));
router.patch('/movies/:id', asyncHandler(async (req, res) => {
  const movie = await Movie.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!movie) return res.status(404).json({ message: 'Movie not found' });
  res.json({ movie });
}));
router.delete('/movies/:id', asyncHandler(async (req, res) => {
  const movie = await Movie.findByIdAndUpdate(req.params.id, { active: false }, { new: true });
  if (!movie) return res.status(404).json({ message: 'Movie not found' });
  res.json({ message: 'Movie archived' });
}));
router.post('/theatres', asyncHandler(async (req, res) => res.status(201).json({ theatre: await Theatre.create(req.body) })));
router.post('/shows', asyncHandler(async (req, res) => {
  const show = await Show.create(req.body);
  const { rows = 8, seatsPerRow = 12 } = show.seatLayout;
  const seats = [];
  for (let r = 0; r < rows; r++) for (let n = 1; n <= seatsPerRow; n++) {
    const row = String.fromCharCode(65 + r);
    seats.push({ show: show._id, code: `${row}${n}`, row, number: n });
  }
  await Seat.insertMany(seats);
  res.status(201).json({ show, seatsCreated: seats.length });
}));
router.delete('/shows/:id', asyncHandler(async (req, res) => {
  const show = await Show.findByIdAndUpdate(req.params.id, { status: 'cancelled' }, { new: true });
  if (!show) return res.status(404).json({ message: 'Show not found' });
  res.json({ show });
}));
export default router;
