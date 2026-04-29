const mongoose = require('mongoose')
require('dotenv').config()

const mongoURI = process.env.MONGODB_URI.replace("<db_name>", "daydatadb")
const daydatadb = mongoose.createConnection(mongoURI)

let daydataSchema = new mongoose.Schema({
    date: {
        type: Date,
    },
    fertile_no: {
        type: Number,
    },
    infertile_no: {
        type: Number,
    },
})

let DayData = daydatadb.model("DayData", daydataSchema)

module.exports = DayData;