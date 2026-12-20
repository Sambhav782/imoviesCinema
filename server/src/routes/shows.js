import { Router } from 'express';
import { Show, Seat } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get('/:id/seats', asyncHandler(async (req, res) => {
  const show = await Show.findById(req.params.id)
    .populate('movie', 'title poster')
    .populate('theatre', 'name city');

  if (!show || show.status !== 'scheduled') {
    return res.status(404).json({ message: 'Show not found' });
  }

  // Release expired holds before returning the latest seat map to the client.
  await Seat.updateMany(
    { show: show._id, status: 'held', holdExpiresAt: { $lte: new Date() } },
    { $set: { status: 'available', holdBy: null, holdExpiresAt: null } },
  );

  const seats = await Seat.find({ show: show._id })
    .select('code row number status holdExpiresAt')
    .sort({ row: 1, number: 1 })
    .lean();

  res.json({ show, seats });
}));

export default router;
