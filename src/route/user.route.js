const express = require('express')
const User = require('../models/user.model')
const route = express.Router()

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Parol maydonini javobdan olib tashlaydi.
 */
const sanitizeUser = (user) => {
    const obj = typeof user.toObject === 'function' ? user.toObject() : { ...user }
    delete obj.password
    return obj
}

const handleRegister = async (request, response) => {
    try {
        const body = request.body || {}
        const name = typeof body.name === 'string' ? body.name.trim() : ''
        const username = typeof body.username === 'string' ? body.username.trim() : ''
        const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
        const password = typeof body.password === 'string' ? body.password : ''
        const surname = typeof body.surname === 'string' && body.surname.trim()
            ? body.surname.trim()
            : undefined

        if (!name || !username || !email || !password) {
            return response.status(400).json({
                message: "Barcha majburiy maydonlarni (name, username, email, password) to'ldiring"
            })
        }

        if (/\s/.test(username)) {
            return response.status(400).json({
                message: "Username bo'sh joylarsiz bo'lishi kerak"
            })
        }

        if (!EMAIL_REGEX.test(email)) {
            return response.status(400).json({
                message: "Email formati noto'g'ri"
            })
        }

        if (password.length < 4) {
            return response.status(400).json({
                message: "Parol kamida 4 ta belgidan iborat bo'lishi kerak"
            })
        }

        const [emailExist, usernameExist] = await Promise.all([
            User.findOne({ email }),
            User.findOne({ username })
        ])

        if (emailExist) {
            return response.status(409).json({
                message: "Bu email bilan foydalanuvchi allaqachon mavjud"
            })
        }

        if (usernameExist) {
            return response.status(409).json({
                message: "Bu username allaqachon band"
            })
        }

        const user = await User.create({
            name,
            surname,
            age: body.age,
            email,
            password,
            phone: body.phone,
            avatar: body.avatar,
            username,
            dateBirth: body.dateBirth,
            description: body.description
        })

        return response.status(201).json({
            message: "User muvaffaqiyatli yaratildi",
            user: sanitizeUser(user)
        })
    } catch (error) {
        if (error?.code === 11000) {
            return response.status(409).json({
                message: "Bunday foydalanuvchi allaqachon mavjud"
            })
        }
        if (error?.name === 'ValidationError') {
            return response.status(400).json({
                message: error.message || "Ma'lumotlar formati noto'g'ri"
            })
        }
        return response.status(500).json({
            message: "Ro'yxatdan o'tishda server xatoligi yuz berdi"
        })
    }
}

// Register & Create
route.post('/register', handleRegister)
route.post('/create', handleRegister)

// Login (email yoki username orqali)
route.post('/login', async (request, response) => {
    try {
        const body = request.body || {}
        const rawIdentifier = body.email ?? body.username ?? body.login
        const identifier = typeof rawIdentifier === 'string' ? rawIdentifier.trim() : ''
        const password = typeof body.password === 'string' ? body.password : ''

        if (!identifier || !password) {
            return response.status(400).json({
                message: "Email (yoki username) va parol kiritilishi shart"
            })
        }

        const normalized = identifier.toLowerCase()
        const user = await User.findOne({
            $or: [
                { email: normalized },
                { email: identifier },
                { username: identifier }
            ]
        })

        if (!user || user.password !== password) {
            return response.status(401).json({
                message: "Email/username yoki parol noto'g'ri"
            })
        }

        return response.status(200).json({
            message: "Tizimga muvaffaqiyatli kirdingiz",
            user: sanitizeUser(user)
        })
    } catch (error) {
        return response.status(500).json({
            message: "Tizimga kirishda server xatoligi yuz berdi"
        })
    }
})

// Read
route.get('/getAll', async (req, res) => {
    try {
        const users = await User.find().select('-password')

        return res.status(200).json({
            users
        })
    } catch (error) {
        return res.status(500).json({
            message: "Foydalanuvchilarni olishda server xatoligi yuz berdi"
        })
    }
})
// Update
// Delete


module.exports = route