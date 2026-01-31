//importing mongoose lib
const { request } = require("express");
const mongoose = require("mongoose");

//asyn function coz DB connection takes time
async function connectMongo() {
    //reading connection string from env local
  const uri = process.env.MONGODB_URI;

  //debug print
  console.log("MONGODB_URI seen by Node:", uri); // DEBUG LINE

  //if env variable MissingSlotContext, fail clearly instead of silently
  if (!uri) {
    throw new Error("MONGODB_URI is missing. Check .env.local location/name.");
  }

  //prevents reconnecting every request
  if (mongoose.connection.readyState === 1) {
    console.log("Mongo already connected ✅");
    return mongoose.connection;
  }

//connects to mongodb with 5 sec timer
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000
  });

//cnf connection nd return connection obj
  console.log("MongoDB connected ✅");
  return mongoose.connection;
}

//exports the func so servercan call it. 
module.exports = { connectMongo };
