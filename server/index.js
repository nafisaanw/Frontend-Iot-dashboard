import express from "express";
import http from "http";
import { Server } from "socket.io";
import { createAdapter } from "@socket.io/redis-adapter";
import { pubClient, subClient } from "./redis.js";
import { setupSocket } from "./socket.js";

const app = express();

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
  },
});

io.adapter(createAdapter(pubClient, subClient));

app.get("/", (req, res) => {
  res.send("IoT Backend Running");
});

io.adapter(createAdapter(pubClient, subClient));
setupSocket(io, subClient);

server.listen(4000, () => {

  console.log("🚀 Server running at http://localhost:4000");

});