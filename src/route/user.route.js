const express = require('express')
const User = require('../models/user.model')
const route = express.Router()

// Create
route.post('/create', async (request, response) => {
    const { name, surname, age, email, password, phone, avatar, username, dateBirth, description } = request.body

    if (!name || !email || !password) {
        return response.status(400).json({
            message: "hamma o'zgaruvchilarni yuborish shart"
        })
    }

    const userExist = await User.findOne({ email }) // true

    if (!!userExist) {
        return response.status(400).json({
            message: "Bunday foydalanuvchi mavjud"
        })
    }

    const user = await User.create({
        name,
        surname,
        age,
        email,
        password,
        phone,
        avatar,
        username,
        dateBirth,
        description
    })

    response.status(201).json({
        message: "User muvofiqiyatli yaratildi",
        user
    })
    console.log("ISHLADI")
})
// Read
route.get('/getAll', async (req, res) => {
    const users = await User.find()

    res.status(200).json({
        users
    })
})
// Update
// Delete


module.exports = route