import http from "node:http";
import { WebSocketServer } from "ws";
import fs from "node:fs/promises";
import path from "path";

const PORT = process.env.PORT ?? 9000;

// Simple http request
const httpServer = http.createServer(async function (req, res) {
  // To interact  with UI
  const indexFile = await fs.readFile(path.resolve("./index.html", "utf-8"));
  res.setHeader("Content-Type", "text/html");
  return res.end(indexFile);
});

// Upgrade http request(Frontend send request)
const wsServer = new WebSocketServer({ server:httpServer});

// Handler funtion
// Establish a connection with client
wsServer.on("connection", (websocket) => {
  console.log(`websocket connection...`);
  // Client send data would be display here
  websocket.on("message", (data) => {
    console.log(`Websocket Message Received`, data.toString());
  });
});

httpServer.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
