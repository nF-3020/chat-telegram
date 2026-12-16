const mongoose = require('mongoose')

const connectDatabase = async () => {
    try {
        await mongoose.connect('mongodb+srv://Bekzod:6862442@cluster0.vssewsn.mongodb.net/uzum2918')
        console.log("MongoDB ulandi")
    } catch (e) {
        console.log("MONGODB degi hatolik: ", e)
    }
}

module.exports = connectDatabase