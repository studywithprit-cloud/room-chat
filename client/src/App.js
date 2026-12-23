import React, { useEffect, useState } from "react";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000");

function App() {
  const [username, setUsername] = useState("Loading...");
  const [room, setRoom] = useState("");
  const [joined, setJoined] = useState(false);

  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/user/me", {
      headers: {
        authorization: localStorage.getItem("token"),
      },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.name) {
          setUsername(data.name);
        }
      });

    socket.on("loadMessages", (messages) => {
      setChat(messages);
    });

    socket.on("receiveRoomMessage", (data) => {
      setChat((prev) => [...prev, data]);
    });

    return () => {
      socket.off("loadMessages");
      socket.off("receiveRoomMessage");
    };
  }, []);

  const joinRoom = () => {
    if (!room) return;

    socket.emit("joinRoom", room);

    setJoined(true);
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

  // 🔥 JOIN SCREEN
  if (!joined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        <div className="backdrop-blur-lg bg-white/10 border border-white/20 p-10 rounded-2xl shadow-2xl w-[400px]">
          <h1 className="text-3xl font-bold mb-6 text-center">
            🚀 Join Room
          </h1>

          <p className="mb-4 text-center text-slate-300">
            Logged in as: {username}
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
                💬 Room: {room}
              </h1>

              <p className="text-slate-300">
                Logged in as: {username}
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

          <div className="flex gap-4">
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type message..."
              className="flex-1 p-4 rounded-xl bg-slate-800 border border-slate-600 text-white"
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