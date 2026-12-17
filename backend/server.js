require("dotenv").config();
const connectDB = require("./db");
const app = require("./app");
const User = require("./models/User");

async function start() {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is missing in backend/.env");
  await connectDB();
  await User.init();
 const port = process.env.PORT || 3000;

app.listen(port, "0.0.0.0", () => {
  console.log(`API running on port ${port}`);
});
}
start().catch(error => {
  console.error("Could not start API:", error.message);
  process.exit(1);
});
