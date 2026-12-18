// 
const connectDatabase = require('./config/database.js')
const express = require('express')
const cors = require('cors')
const userRoute = require('./route/user.route.js')
const http = require('http')
const { Server } = require('socket.io')

// settings
const app = express()
const server = http.createServer(app)

app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:5174'],
}))

app.use(express.json())
const PORT = 5000


// har bir so'rovdan oldin DB ulanganini tekshiramiz
app.use(async (req, res, next) => {
    try {
        await connectDatabase()
        next()
    } catch (e) {
        res.status(503).json({ message: "Database bilan ulanishda xatolik" })
    }
})

app.use('/users', userRoute)


const io = new Server(server, {
    cors: {
        origin: ["*", 'http://localhost:5173', 'http://localhost:5174'],
        methods: ["GET", "POST"]
    }
})

io.on('connection', (user) => {
    // client ulanayotganda o'z userId'sini yuboradi: io(URL, { auth: { userId } })
    const userId = user.handshake.auth.userId
    console.log('User connected:', user.id, 'userId:', userId)

    if (!userId) {
        return user.disconnect()
    }

    // har bir user o'z id'si nomidagi xonaga (room) qo'shiladi
    user.join(userId)

    user.on('message', (data) => {
        const message = {
            sender: userId, // sender'ni clientdan emas, ulanishdan olamiz
            recipient: data.recipient,
            content: data.content,
            timestamp: data.timestamp || new Date(),
        }
        console.log('message:', message)

        // faqat qabul qiluvchiga va yuboruvchining o'ziga yuboramiz
        io.to(message.recipient).to(userId).emit('message', message)
    })

    user.on('disconnect', () => {
        console.log('User disconnected:', user.id)
    })
})


server.listen(PORT, () => {
    console.log(`Server http://localhost:${PORT} PORTDA da ishga tushdi `)
})

connectDatabase().catch(() => {})