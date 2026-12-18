const mongoose = require('mongoose')

let connectionPromise = null

const connectDatabase = async () => {
    // ulangan bo'lsa qaytadan ulanmaymiz
    if (mongoose.connection.readyState === 1) return

    if (!connectionPromise) {
        connectionPromise = mongoose.connect('mongodb+srv://Bekzod:6862442@cluster0.vssewsn.mongodb.net/uzum2918')
            .then(() => console.log("MongoDB ulandi"))
            .catch((e) => {
                // xato bo'lsa keyingi so'rovda yana urinib ko'radi
                connectionPromise = null
                console.log("MONGODB degi hatolik: ", e)
                throw e
            })
    }

    return connectionPromise
}

module.exports = connectDatabase
