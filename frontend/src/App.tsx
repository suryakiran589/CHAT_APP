
import {  useEffect, useRef, useState } from 'react'
import {socket} from "../utilities/socket"


function App() {
  const [recId,setRecId] = useState("")
  const [userId,setUserId] = useState("")
  const [messages,setMessages] = useState<any | null>(null)
  const msg = useRef(null)

  useEffect(() =>{
    socket.connect()
    socket.on("connect",() =>{
      console.log("user conected")
    })
    
    socket.on("joined-room",(room) =>{
      console.log("joined ",room)
    })

    socket.on("receive",(data) =>{
      setMessages((prev:any) =>{
        return [...prev , data]
      })
    })

    return () => {socket.disconnect()}
  },[])
  

  return (
    <>
        <form onSubmit={(e)=>{
          e.preventDefault();
      
        }}>
          <label htmlFor="username">userId</label>
          <input type="text" name='username' value={userId} onChange={(e) =>{
            setUserId(e.target.value)
          }} />
          <label htmlFor="room">receiver</label>
          <input type="text" name='room' value={recId} onChange={(e)=>{setRecId(e.target.value)}}/>
          <button onClick={() =>{
                 socket.emit("join-room",userId,recId,"hi"
    )
          }}>send</button>
          <input ref={msg} type="text"  />
          <button onClick={() =>{
          socket.emit("send-msg",{sender:userId,receiver:recId,msg:msg?.current?.value})
          console.log("triggerd send msg")
          }}>send</button>
        </form>
        {messages && messages.map((data:any) => {
          return <div>
            <p>{data.sender}</p>
            <p>{data.msg}</p>
          </div>
        } )}
    </>
  )
}

export default App
