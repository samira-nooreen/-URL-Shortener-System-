const mongoose = require('mongoose');
const env = require('./env');

async function connectDb() {
  await mongoose.connect(env.mongoUri);
  // eslint-disable-next-line no-console
  console.log('DB connected successfully');
}

module.exports = { connectDb };
