import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDB } from './config/db.js';
import { User, Movie, Theatre, Show, Seat } from './models/index.js';

await connectDB();

// WARNING: This seed is destructive for cinema data; use only with a disposable development database.
await Promise.all([
  Movie.deleteMany({}),
  Theatre.deleteMany({}),
  Show.deleteMany({}),
  Seat.deleteMany({}),
]);

const adminEmail = process.env.ADMIN_EMAIL || 'admin@imovies.local';
const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe123!';

// Upsert the admin so re-seeding also resets the configured admin password.
await User.updateOne(
  { email: adminEmail },
  {
    $set: {
      name: 'iMovies Admin',
      password: await bcrypt.hash(adminPassword, 12),
      role: 'admin',
    },
  },
  { upsert: true },
);

const movies = await Movie.insertMany([
  {
    title: 'The Last Horizon',
    synopsis: 'A pilot crosses a mysterious frontier to bring a lost colony home.',
    genres: ['Sci-Fi', 'Adventure'],
    durationMins: 132,
    language: 'English',
    certificate: 'U/A',
    rating: 8.4,
    poster: 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=700',
    releaseDate: new Date(),
  },
  {
    title: 'Midnight in Mumbai',
    synopsis: 'Two strangers find their lives intertwined over one unforgettable night.',
    genres: ['Drama', 'Romance'],
    durationMins: 118,
    language: 'Hindi',
    certificate: 'U/A',
    rating: 7.9,
    poster: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=700',
    releaseDate: new Date(),
  },
  {
    title: 'Wild Circuit',
    synopsis: 'A rookie racer takes on the toughest championship of her life.',
    genres: ['Action', 'Sport'],
    durationMins: 124,
    language: 'English',
    certificate: 'UA',
    rating: 8.1,
    poster: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=700',
    releaseDate: new Date(),
  },
]);

const theatre = await Theatre.create({
  name: 'iMovies Grand',
  city: 'Greater Noida',
  address: 'Knowledge Park, Greater Noida',
  screens: [{ name: 'Screen 1', rows: 8, seatsPerRow: 12 }],
});

// Give each demo movie one future show and generate its seat documents.
for (const movie of movies) {
  const show = await Show.create({
    movie: movie._id,
    theatre: theatre._id,
    screenName: 'Screen 1',
    startsAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    price: 220,
    seatLayout: { rows: 8, seatsPerRow: 12 },
  });

  const seats = [];
  for (let rowIndex = 0; rowIndex < 8; rowIndex++) {
    for (let seatNumber = 1; seatNumber <= 12; seatNumber++) {
      const row = String.fromCharCode(65 + rowIndex);
      seats.push({
        show: show._id,
        code: `${row}${seatNumber}`,
        row,
        number: seatNumber,
      });
    }
  }

  await Seat.insertMany(seats);
}

console.log('Seed complete. Admin:', adminEmail, '| password:', adminPassword);
await (await import('mongoose')).default.disconnect();
