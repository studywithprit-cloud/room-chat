function attachRooms(io, Message) {
  io.on("connection", socket => {
    socket.emit("identity",socket.data.name);
    if (socket.data.expiry) {
      const expiry = setTimeout(()=>socket.disconnect(),Math.max(0,socket.data.expiry-Date.now()));
      socket.on("disconnect",()=>clearTimeout(expiry));
    }
    let current = null;
    let joining = false;
    socket.on("joinRoom", async name => {
      if (joining || typeof name !== "string" || !/^[a-z0-9_-]{1,40}$/i.test(name)) {
        socket.emit("roomError","Choose 1–40 letters, digits, underscores or hyphens.");
        return;
      }
      joining = true;
      try {
        const recent = await Message.find({room:name}).sort({createdAt:-1}).limit(50);
        if (!socket.connected) return;
        if (current) await socket.leave("chat:"+current);
        current = null;
        await socket.join("chat:"+name);
        current = name;
        socket.emit("loadMessages",recent.reverse());
      } catch {
        socket.emit("roomError","Could not load this room.");
      } finally { joining = false; }
    });
    socket.on("sendRoomMessage", async data => {
      const text = typeof data?.text === "string" ? data.text.trim() : "";
      if (!current || joining || data?.room !== current || !text || text.length > 1000) {
        socket.emit("roomError","Join the room and send 1–1000 characters.");
        return;
      }
      const room = current;
      try {
        const saved = await Message.create({room,text,username:socket.data.name,time:new Date().toISOString()});
        io.to("chat:"+room).emit("receiveRoomMessage",saved);
      } catch {
        socket.emit("roomError","Message could not be saved.");
      }
    });
  });
}
module.exports = {attachRooms};
