const app = require('./app');
const mongoose = require('mongoose');
const env = require('./config/env');
const { connectDb } = require('./config/db');

let server;
let shuttingDown = false;

async function gracefulShutdown(signal) {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;

  // eslint-disable-next-line no-console
  console.log(`${signal} received. Shutting down gracefully...`);

  try {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await mongoose.connection.close(false);
    process.exit(0);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Error during graceful shutdown', error);
    process.exit(1);
  }
}

async function start() {
  try {
    await connectDb();
    server = app.listen(env.port, () => {
      // eslint-disable-next-line no-console
      console.log(`Server running on port ${env.port}`);
    });

    process.on('SIGTERM', () => {
      gracefulShutdown('SIGTERM');
    });

    process.on('SIGINT', () => {
      gracefulShutdown('SIGINT');
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to start server', error);
    process.exit(1);
  }
}

start();
