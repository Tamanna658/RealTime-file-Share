//imp ongoose 
const mongoose = require("mongoose");

//defines structure fro docs stored in mongodb
const TransferLogSchema = new mongoose.Schema({
//fields logged when transfer is done
  roomId: String,
  fileName: String,
  fileSize: Number,
  senderSocketId: String,
  receiverSocketId: String,
  //auto timestamp each record 
  createdAt: { type: Date, default: Date.now }
});

//if model exists use it otherwise create it 
module.exports =
  mongoose.models.TransferLog || mongoose.model("TransferLog", TransferLogSchema);