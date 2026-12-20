import mongoose from "mongoose";

const { Schema, model } = mongoose;
const image = { type: String, default: "" };

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ["customer", "admin"], default: "customer" },
    phone: { type: String, default: "" },
  },
  { timestamps: true },
);

const movieSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, index: true },
    synopsis: { type: String, required: true },
    poster: image,
    backdrop: image,
    trailerUrl: image,
    genres: [{ type: String, index: true }],
    language: { type: String, default: "English" },
    durationMins: { type: Number, min: 1, required: true },
    certificate: { type: String, default: "U/A" },
    releaseDate: Date,
    cast: [String],
    director: String,
    rating: { type: Number, min: 0, max: 10, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

// Search movie text fields while keeping the movie's language value separate from index settings.
movieSchema.index(
  { title: "text", synopsis: "text", genres: "text" },
  { language_override: "textIndexLanguage" },
);

const theatreSchema = new Schema(
  {
    name: { type: String, required: true },
    city: { type: String, required: true, index: true },
    address: String,
    screens: [
      {
        name: String,
        rows: { type: Number, default: 8 },
        seatsPerRow: { type: Number, default: 12 },
      },
    ],
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const showSchema = new Schema(
  {
    movie: {
      type: Schema.Types.ObjectId,
      ref: "Movie",
      required: true,
      index: true,
    },
    theatre: {
      type: Schema.Types.ObjectId,
      ref: "Theatre",
      required: true,
      index: true,
    },
    screenName: { type: String, required: true },
    startsAt: { type: Date, required: true, index: true },
    endsAt: Date,
    price: { type: Number, required: true, min: 0 },
    seatLayout: {
      rows: { type: Number, default: 8 },
      seatsPerRow: { type: Number, default: 12 },
    },
    status: {
      type: String,
      enum: ["scheduled", "cancelled", "completed"],
      default: "scheduled",
    },
  },
  { timestamps: true },
);
showSchema.index({ movie: 1, theatre: 1, startsAt: 1 });

const seatSchema = new Schema(
  {
    show: {
      type: Schema.Types.ObjectId,
      ref: "Show",
      required: true,
      index: true,
    },
    code: { type: String, required: true },
    row: String,
    number: Number,
    status: {
      type: String,
      enum: ["available", "held", "booked"],
      default: "available",
    },
    holdBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    holdExpiresAt: { type: Date, default: null },
  },
  { timestamps: true },
);
seatSchema.index({ show: 1, code: 1 }, { unique: true });

// Expire held-seat documents after their hold deadline; booked seats are excluded by the partial filter.
seatSchema.index(
  { holdExpiresAt: 1 },
  {
    expireAfterSeconds: 0,
    partialFilterExpression: {
      status: "held",
      holdExpiresAt: { $type: "date" },
    },
  },
);

const bookingSchema = new Schema(
  {
    reference: { type: String, unique: true, index: true },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    show: { type: Schema.Types.ObjectId, ref: "Show", required: true },
    seats: [{ type: Schema.Types.ObjectId, ref: "Seat" }],
    seatCodes: [String],
    amount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "failed"],
      default: "pending",
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "refunded", "failed"],
      default: "pending",
    },
    cancelledAt: Date,
  },
  { timestamps: true },
);

const paymentSchema = new Schema(
  {
    booking: {
      type: Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
      index: true,
    },
    provider: { type: String, default: "mock" },
    providerReference: String,
    amount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    status: {
      type: String,
      enum: ["pending", "success", "failed", "refunded"],
      default: "pending",
    },
  },
  { timestamps: true },
);

const notificationSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: String,
    message: String,
    readAt: Date,
  },
  { timestamps: true },
);

export const User = model("User", userSchema);
export const Movie = model("Movie", movieSchema);
export const Theatre = model("Theatre", theatreSchema);
export const Show = model("Show", showSchema);
export const Seat = model("Seat", seatSchema);
export const Booking = model("Booking", bookingSchema);
export const Payment = model("Payment", paymentSchema);
export const Notification = model("Notification", notificationSchema);
