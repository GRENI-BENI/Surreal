import { app } from './app';
import { connectDB } from './db/surreal';

const port = process.env.PORT || 3000;

async function startServer() {
  await connectDB();
  app.listen(port, () =>
    console.log(`Server started at http://localhost:${port}`)
  );
}

startServer();
