const express = require("express");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http);
app.use(express.static(__dirname));
let player = "", amount = 0, bidder = "", timer = 30, interval;
let teams = {}, history = [];

io.on("connection", socket => {
  socket.on("join", name => {
    teams[socket.id] = { name, budget: 10000 };
    socket.emit("update", { player, amount, bidder, time: timer });
    socket.emit("history", history);
  });
  socket.on("bid", () => {
    if (!player) return;
    let team = teams[socket.id];
    if (!team || team.budget < amount + 100) return socket.emit("status", "Insufficient budget");
    amount += 100;
    bidder = team.name;
    updateAll();
    resetTimer();
  });
});

function updateAll() {
  io.emit("update", { player, amount, bidder, time: timer });
}

function resetTimer() {
  timer = 10;
  clearInterval(interval);
  interval = setInterval(() => {
    timer--;
    updateAll();
    if (timer <= 0) {
      clearInterval(interval);
      if (bidder) {
        let team = Object.values(teams).find(t => t.name === bidder);
        if (team) team.budget -= amount;
        history.push({ player, amount, bidder });
      }
      player = ""; amount = 0; bidder = "";
      updateAll();
      io.emit("history", history);
    }
  }, 1000);
}

// Admin triggers auction via terminal
const readline = require("readline").createInterface({ input: process.stdin, output: process.stdout });
function askPlayer() {
  readline.question("Enter Player Name: ", name => {
    player = name; amount = 0; bidder = ""; timer = 30;
    updateAll();
    resetTimer();
    askPlayer();
  });
}
askPlayer();

http.listen(3000, () => console.log("Server running on http://localhost:3000"));
