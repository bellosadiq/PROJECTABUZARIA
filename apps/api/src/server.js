const { app } = require('./app');
const { connectToDatabase } = require('./config/database');
const { env } = require('./config/env');

async function startServer() {
  await connectToDatabase();

  app.listen(env.PORT, () => {
    console.log(`API listening on http://localhost:${env.PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server');
  console.error(error);
  process.exit(1);
});

