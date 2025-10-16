import http from "http"
import { Server } from "socket.io"
import express from "express"
import cors from "cors"
import pg from 'pg'
import dotenv from 'dotenv'

dotenv.config()

const app = express()
const httpServer = http.createServer(app)
const io = new Server(httpServer,{
  cors:{
    origin:"*"
  }
})
app.use(cors())
app.use(express.json())

const PORT = process.env.PORT 
const {Pool} =pg
const pool = new Pool({
            user: process.env.DATABASE_USER,
            host: process.env.DATABASE_HOST,
            database: process.env.DATABASE_NAME,
            password: 'npg_7jCF5YIqlEDs',
            port:Number( process.env.DATABASE_PORT ), 
            ssl: {
    rejectUnauthorized: false, // important for Neon
  },

        });

await pool.connect();


app.get("/api/",async (req,res) =>{
  const data = await pool.query('SELECT * FROM users ')
    res.json({success:true,data:data.rows})
    
})

io.on("connection",(socket) =>{
  console.log(socket.id)
    socket.on("join-room",(senderId,recID) =>{
      const roomId = [senderId,recID].sort().join("")

      socket.join(roomId)


    })
    socket.on("send-msg",(data) =>{
      console.log(data)
      io.to([data.sender,data.receiver].sort().join("")).emit("receive",{msg:data.msg,sender:data.sender})
    })
    socket.on("disconnect",() =>{
      console.log("disconnected")
    })
})

httpServer.listen(PORT,() =>{
  console.log("ruuning on port 3000")
})

