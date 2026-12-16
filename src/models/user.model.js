const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    surname: {
        type: String,
        required: false
    },
    username: {
        type: String,
        required: true
    },
    age: {
        type: Number,
        required: false
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    description: {
        type: String,
        required: false
    },
    phone: {
        type: String,
        required: false
    },
    password: {
        type: String,
        required: true
    },
    dateBirth: {
        type: Date,
        required: false,
    },
    avatar: [
        {
            type: String,
            required: false
        }
    ]
})

const User = mongoose.model('User', userSchema)
module.exports = User