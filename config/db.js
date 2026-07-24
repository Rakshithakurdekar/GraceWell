const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

// Additional connection event logging for runtime visibility
mongoose.connection.on('connected', () => {
  console.log('Mongoose event: connected');
});
mongoose.connection.on('error', (err) => {
  console.error('Mongoose event: error', err);
});
mongoose.connection.on('disconnected', () => {
  console.warn('Mongoose event: disconnected');
});
mongoose.connection.on('reconnected', () => {
  console.log('Mongoose event: reconnected');
});

module.exports = connectDB;
