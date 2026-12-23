const mongoose = require("mongoose");

const historySchema = new mongoose.Schema({
  userId: String,
  action: String,
  metadata: Object,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("History", historySchema);