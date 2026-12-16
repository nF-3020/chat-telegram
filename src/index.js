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


app.use('/users', userRoute)


const io = new Server(server, {
    cors: {
        origin: ["*", 'http://localhost:5173', 'http://localhost:5174'],
        methods: ["GET", "POST"]
    }
})

io.on('connection', (user) => {
    console.log('User connected:', user.id)

    user.on('message', (data) => {
        console.log('message:', data)

        io.emit('message', data)
    })

    user.on('disconnect', () => {
        console.log('User disconnected:', user.id)
    })
})


server.listen(PORT, () => {
    console.log(`Server http://localhost:${PORT} PORTDA da ishga tushdi `)
})

connectDatabase()