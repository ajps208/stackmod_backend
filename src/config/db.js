const mongooose = require("mongoose");

const db = async () => {
  try {
    await mongooose.connect(process.env.MONGO_URI);
    console.log("Db connected Successfully");
  } catch (error) {
    console.error("Db error", error);
  }
};

module.exports = db;
