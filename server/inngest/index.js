import { Inngest } from "inngest";
import Booking from "../models/Booking.js";
import Show from "../models/Show.js";
import Room from "../models/Room.js";
import axios from "axios";
import Movie from "../models/Movie.js";

// Create a client to send and receive events
export const inngest = new Inngest({ id: "movie-ticket-booking" });

// Inngest Function to cancel booking and release seats if unpaid
const releaseSeatsAndDeleteBooking = inngest.createFunction(
  { id: "release-seats-and-delete-booking" },
  { event: "booking/created" },
  async ({ event, step }) => {
    const tenMinutesLater = new Date(Date.now() + 10 * 60 * 1000);
    await step.sleepUntil("wait-for-10-minutes", tenMinutesLater);

    await step.run("check-payment-status", async () => {
      const bookingId = event.data.bookingId;
      const booking = await Booking.findById(bookingId);

      // If payment is not made, release seats and mark booking as cancelled
      if (booking && !booking.isPaid && !booking.isCancelled) {
        const unsetSeats = {};
        booking.bookedSeats.forEach((seat) => {
          unsetSeats[`occupiedSeats.${seat}`] = 1;
        });
        if (Object.keys(unsetSeats).length > 0) {
          await Show.findByIdAndUpdate(booking.show, { $unset: unsetSeats });
        }

        booking.isCancelled = true;
        booking.cancellationReason = "Quá hạn thanh toán (10 phút)";
        await booking.save();
      }
    });
  },
);

// Inngest Function to auto add movies and shows every day using TMDB API
const autoAddMovies = inngest.createFunction(
  { id: "auto-add-movies" },
  {
    cron: "0 0 * * *", // runs every day
  },
  async () => {
    try {
      const { data } = await axios.get(
        "https://api.themoviedb.org/3/movie/now_playing",
        {
          headers: {
            Authorization: `Bearer ${process.env.TMDB_API_KEY}`,
          },
        },
      );

      const movies = data.results.slice(0, 5); // top 5 movies

      for (const movie of movies) {
        const movieId = movie.id.toString();

        let movieExists = await Movie.findById(movieId);

        if (!movieExists) {
          const movieDetails = {
            _id: movieId,
            title: movie.title,
            overview: movie.overview,
            poster_path: movie.poster_path,
            backdrop_path: movie.backdrop_path,
            release_date: movie.release_date,
            original_language: movie.original_language,
            tagline: "",
            genres: [],
            casts: [],
            vote_average: movie.vote_average,
            runtime: 120,
          };

          movieExists = await Movie.create(movieDetails);
        }

        // create shows for next 5 days
        for (let i = 1; i <= 5; i++) {
          const date = new Date();
          date.setDate(date.getDate() + i);

          const showTimes = ["10:00", "14:00", "18:00", "21:00"];

          for (const time of showTimes) {
            const [hours, minutes] = time.split(":").map(Number);
            const showDateTime = new Date(date);
            showDateTime.setHours(hours, minutes, 0, 0);

            const existingShow = await Show.findOne({
              movie: movieId,
              showDateTime,
            });

            if (!existingShow) {
              const defaultRoom = await Room.findOne({ isActive: { $ne: false } });
              if (defaultRoom) {
                await Show.create({
                  movie: movieId,
                  room: defaultRoom._id,
                  showDateTime,
                  showPrice: 85000,
                  occupiedSeats: {},
                });
              }
            }
          }
        }
      }

      return { message: "Movies and shows updated automatically." };
    } catch (error) {
      console.error(error);
    }
  },
);

export const functions = [releaseSeatsAndDeleteBooking, autoAddMovies];
