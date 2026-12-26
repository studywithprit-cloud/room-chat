import React, { useEffect, useState } from "react";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000", {
  autoConnect:false,
  auth: callback => callback({token:localStorage.getItem("token")})
});

function App() {
  const [username, setUsername] = useState("");
  const [room, setRoom] = useState("");
  const [joined, setJoined] = useState(false);

  const [error,setError] = useState("");
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);

  useEffect(() => {
    function signInAgain() {
      setJoined(false);
      setError("Please sign in again.");
    }
    socket.on("connect_error",signInAgain);
    socket.on("disconnect",()=>setJoined(false));
    socket.on("roomError",setError);
    socket.on("identity",name=>{ setUsername(name); setError(""); });
    if (localStorage.getItem("token")) socket.connect();
    else setError("Sign in to join public rooms.");
    socket.on("loadMessages", (messages) => {
      setJoined(true);
      setError("");
      setChat(messages);
    });

    socket.on("receiveRoomMessage", (data) => {
      setChat((prev) => [...prev, data]);
    });

    return () => {
      socket.off("disconnect");
      socket.off("connect_error");
      socket.off("identity");
      socket.off("roomError");
      socket.off("loadMessages");
      socket.disconnect();
      socket.off("receiveRoomMessage");
    };
  }, []);

  const joinRoom = () => {
    if (!room) return;

    if (!localStorage.getItem("token")) return setError("Sign in first.");
    setError("");
    socket.emit("joinRoom", room.trim());
    setRoom(room.trim());

  };

  const sendMessage = () => {
    if (message.trim() === "") return;

    const msgData = {
      room,
      username,
      text: message,
      time: new Date().toLocaleTimeString(),
    };

    socket.emit("sendRoomMessage", msgData);

    setMessage("");
  };

  async function login(e) {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.target));
    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(fields)
      });
      const data = await response.json();
      if (!response.ok || !data.token) throw new Error();
      localStorage.setItem("token",data.token);
      setUsername(data.name);
      socket.disconnect();
      socket.connect();
      setError("");
      e.target.reset();
    } catch { setError("Sign in failed. Check credentials and server."); }
  }
  // Join a public room
  if (!joined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        <div className="backdrop-blur-lg bg-white/10 border border-white/20 p-10 rounded-2xl shadow-2xl w-full max-w-[400px]">
          <form onSubmit={login} className="flex flex-col gap-2 text-black">
            <input aria-label="Email" required type="email" name="email" placeholder="Email"/>
            <input aria-label="Password" required type="password" name="password" placeholder="Password"/>
            <button className="text-white" type="submit">Sign in</button>
          </form>
          {error && <p role="alert">{error}</p>}
          <h1 className="text-3xl font-bold mb-6 text-center">
            🚀 Join Room
          </h1>

          <p className="mb-4 text-center text-slate-300">
            {username ? "Signed in as " + username : "Public rooms"}
          </p>

          <input
            placeholder="Enter Room Name"
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            className="w-full p-3 rounded-lg bg-slate-800 text-white border border-slate-600 mb-4"
          />

          <button
            onClick={joinRoom}
            className="w-full bg-blue-600 hover:bg-blue-700 transition p-3 rounded-lg font-semibold"
          >
            Join Chat Room
          </button>
        </div>
      </div>
    );
  }

  // 🔥 CHAT SCREEN
  return (
    <div className="min-h-screen bg-slate-900 text-white p-6">
      <div className="max-w-4xl mx-auto">
        <div className="backdrop-blur-lg bg-white/10 border border-white/20 rounded-2xl shadow-2xl p-6">
          
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold">
                💬 Room: {room} {error && <span role="alert">{error}</span>}
              </h1>

              <p className="text-slate-300">
                {username ? "Signed in as " + username : "Public rooms"}
              </p>
            </div>
          </div>

          <div className="h-[500px] overflow-y-auto bg-slate-800 rounded-xl p-4 mb-4 space-y-4">
            {chat.map((msg, index) => (
              <div
                key={index}
                className="bg-slate-700 p-4 rounded-xl"
              >
                <div className="flex justify-between items-center mb-2">
                  <strong className="text-blue-400">
                    {msg.username}
                  </strong>

                  <small className="text-slate-400">
                    {msg.time}
                  </small>
                </div>

                <p>{msg.text}</p>
              </div>
            ))}
          </div>

          <button onClick={()=>{
            socket.disconnect();
            setUsername("");
            localStorage.removeItem("token");
            setChat([]);
            setJoined(false);
          }}>Sign out</button>
          <div className="flex gap-4">
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={1000} placeholder="Type message..."
              className="min-w-0 flex-1 p-4 rounded-xl bg-slate-800 border border-slate-600 text-white"
            />

            <button
              onClick={sendMessage}
              className="bg-blue-600 hover:bg-blue-700 transition px-6 rounded-xl font-semibold"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;