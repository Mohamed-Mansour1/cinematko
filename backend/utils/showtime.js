// Dates are stored as midnight UTC and time strings are always in Cairo time.
function cairoNow(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Cairo", year: "numeric", month: "2-digit",
    day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`;
}

function isUpcoming(showtime, now = new Date()) {
  const day = new Date(showtime.date).toISOString().slice(0, 10);
  return `${day}T${showtime.startTime}` > cairoNow(now);
}

function makeSeats(rows, columns) {
  const seats = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 1; c <= columns; c++) {
      seats.push({ seatNumber: String.fromCharCode(65 + r) + c, status: "available" });
    }
  }
  return seats;
}

module.exports = { cairoNow, isUpcoming, makeSeats };
