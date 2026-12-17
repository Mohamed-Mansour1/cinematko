// Original fictional films and venues for the university demonstration.
// Names and artwork are invented; these are not real listings or actors' credits.
const movies = [
  { title: "Beyond the Nile", description: "An aspiring photographer travels upriver and finds an unexpected story.", genre: ["Adventure", "Drama"], duration: 116, language: "Arabic", ageRating: "PG", cast: ["Nour El-Wadi", "Adam Safir"] },
  { title: "Midnight in Cairo", description: "A late-night radio host follows a mystery through the city.", genre: ["Mystery", "Thriller"], duration: 104, language: "Arabic", ageRating: "13+", cast: ["Karim Nassar", "Lina Farid"] },
  { title: "The Last Orbit", description: "A small crew faces a difficult decision aboard a research station.", genre: ["Science Fiction"], duration: 128, language: "English", ageRating: "13+", cast: ["Alex Morgan", "Maya Reed"] },
  { title: "Sandstorm Protocol", description: "A desert rescue team races against an approaching storm to deliver a vital message.", genre: ["Action", "Adventure"], duration: 122, language: "Arabic", ageRating: "13+", cast: ["Omar Raouf", "Salma Nabil"] },
  { title: "The Glass City", description: "An engineer discovers a strange pattern in a futuristic metropolis and questions what is real.", genre: ["Science Fiction", "Mystery"], duration: 119, language: "English", ageRating: "13+", cast: ["Leah Stone", "Ethan Vale"] },
  { title: "Echoes of Alexandria", description: "A young woman returns to the coast to reconnect with her family and uncover a long-forgotten memory.", genre: ["Drama"], duration: 108, language: "Arabic", ageRating: "PG", cast: ["Mariam Soliman", "Youssef Amin"] },
  { title: "Little Wings", description: "A little bird sets out across a beautiful valley to find the courage to fly beyond its home.", genre: ["Animation", "Family"], duration: 89, language: "English", ageRating: "G", cast: ["Ella Sky", "Noah Finch"] },
  { title: "A Table for Two", description: "Two strangers meet by chance at a Cairo restaurant and discover that their lives have more in common than they expected.", genre: ["Romance", "Comedy"], duration: 101, language: "Arabic", ageRating: "PG", cast: ["Yasmin Adel", "Tarek Hassan"] }
];
const cinemas = [
  { name: "Cinematko Demo Downtown", city: "Cairo", address: "Demonstration branch, Downtown", facilities: ["Dolby sound", "Accessible seating"] },
  { name: "Cinematko Demo Marina", city: "Alexandria", address: "Demonstration branch, Marina", facilities: ["Concessions"] }
];
// Build repeatable, insert-only upsert operations in Cairo local time.
const { makeSeats, cairoNow, isUpcoming } = require("../utils/showtime");
function makeDemoShowtimeOps(storedMovies, storedCinemas, now = new Date()) {
  const today = new Date(cairoNow(now).slice(0, 10) + "T00:00:00Z");
  const slots = ["19:00", "19:00", "19:00", "17:00", "21:30", "15:00", "12:30", "18:00"];
  const ops = [];
  for (const film of storedMovies) {
    const index = movies.findIndex(m => m.title === film.title);
    for (const venue of storedCinemas) {
      const isMarina = venue.name === cinemas[1].name;
      const startTime = isMarina
        ? (index < 3 ? "20:30" : ["18:30", "22:30", "16:30", "14:00", "19:30"][index - 3])
        : slots[index];
      for (let day = 0; day < 7; day++) {
        const date = new Date(today.getTime() + day * 86400000);
        const fields = { movie: film._id, cinema: venue._id, date, startTime };
        if (!isUpcoming(fields, now)) continue;
        ops.push({ updateOne: { filter: fields, update: { $setOnInsert: { ...fields, ticketPrice: isMarina ? 145 : 120, seats: makeSeats(8, 10) } }, upsert: true } });
      }
    }
  }
  return ops;
}
module.exports = { movies, cinemas, makeDemoShowtimeOps };
