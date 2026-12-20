import { Router } from 'express';
import { Movie, Show, Theatre } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get('/', asyncHandler(async (req, res) => {
  // Clamp pagination values to keep a single request from returning an unbounded list.
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(30, Math.max(1, Number(req.query.limit) || 12));
  const filter = { active: true };

  if (req.query.genre) filter.genres = req.query.genre;
  if (req.query.language) filter.language = req.query.language;
  if (req.query.q) filter.$text = { $search: String(req.query.q) };

  const [movies, total] = await Promise.all([
    Movie.find(filter)
      .sort({ releaseDate: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Movie.countDocuments(filter),
  ]);

  res.json({
    movies,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const movie = await Movie.findOne({ _id: req.params.id, active: true }).lean();
  if (!movie) return res.status(404).json({ message: 'Movie not found' });

  const shows = await Show.find({
    movie: movie._id,
    status: 'scheduled',
    startsAt: { $gt: new Date() },
  })
    .populate('theatre', 'name city address')
    .sort({ startsAt: 1 })
    .lean();

  res.json({ movie, shows });
}));

router.get('/:id/shows', asyncHandler(async (req, res) => {
  const filter = {
    movie: req.params.id,
    status: 'scheduled',
    startsAt: { $gt: new Date() },
  };

  if (req.query.city) {
    const theatres = await Theatre.find({
      city: new RegExp(String(req.query.city), 'i'),
    }).distinct('_id');
    filter.theatre = { $in: theatres };
  }

  const shows = await Show.find(filter)
    .populate('theatre', 'name city address')
    .sort({ startsAt: 1 });

  res.json({ shows });
}));

export default router;
