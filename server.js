import http from "node:http";
import { WebSocketServer } from "ws";
import fs from "node:fs/promises";
import path from "node:path";
import {redisPublish,redisSubscribe} from './connection.js'


const PORT = process.env.PORT ?? 9000;
const REDIS_CHANNEL='ws-messages';

// HTTP server
const httpServer = http.createServer(async (req, res) => {
  if (req.url === "/") {
    const indexFile = await fs.readFile(
      path.resolve("./index.html"),
      "utf-8"
    );

    res.setHeader("Content-Type", "text/html");
    res.end(indexFile);
  }

  if (req.url === "/style.css") {
    const cssFile = await fs.readFile(
      path.resolve("./style.css"),
      "utf-8"
    );

    res.setHeader("Content-Type", "text/css");
    res.end(cssFile);
  }
});

// WebSocket server attached to HTTP server
const wsServer = new WebSocketServer({ server: httpServer });


redisSubscribe.subscribe(REDIS_CHANNEL);
redisSubscribe.on('message',(channel,message)=>{
  if (channel === REDIS_CHANNEL) {
    // Broadcast message to all of your connected client
    wsServer.clients.forEach((client)=>{
      client.send(message.toString())
    })
  }
})

// Establish WebSocket connection with client
wsServer.on("connection", (websocket) => {
  console.log("WebSocket connection established");

  // Receive data from client
  websocket.on("message", async (data) => {
    console.log("WebSocket Message Received:", data.toString());
    // ****
    // Broadcast message to all the clients connected 
    // wsServer.clients.forEach((client) => {
    //     // Because the data you receive in a WebSocket message event is usually a Buffer (binary data), not a normal JavaScript string.
    //   client.send(data.toString());
    //   // ****
    // });
    
    // Relay the message to the broker
    console.log("Relaying  message to the broker")
    await redisPublish.publish(REDIS_CHANNEL,data.toString())
  });
});

httpServer.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
