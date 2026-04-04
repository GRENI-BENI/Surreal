console.log("=== APP STARTING ===");
import { app } from "./app";
import { connectDB } from "./db/surreal";

const PORT = process.env.PORT || 3000;

async function start() {
  console.log("🚀 Starting server initialization...");
  await connectDB();

  app.listen(PORT, () => {
    console.log(`🌐 Server is running on port ${PORT}`);
    console.log(`📄 Swagger docs: http://localhost:${PORT}/docs`);
  });
}

start().catch((err) => {
  console.error("🔥 Fatal error during startup:", err);
  process.exit(1);
});