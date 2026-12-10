const mongoose = require('mongoose');

/**
 * Establishes a MongoDB connection using Mongoose.
 * @param {string} uri - MongoDB connection string.
 * @returns {Promise<typeof mongoose>}
 */
async function connectDB(uri) {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }
  await mongoose.connect(uri);
  return mongoose;
}

/**
 * Closes the active MongoDB connection.
 */
async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

module.exports = { connectDB, disconnectDB };
