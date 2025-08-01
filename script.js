const socket = io();
let team = "";
function login() {
  team = document.getElementById("teamInput").value;
  if (team) {
    document.getElementById("login").style.display = "none";
    document.getElementById("auction").style.display = "block";
    document.getElementById("welcome").innerText = "Welcome, " + team;
    socket.emit("join", team);
  }
}
function placeBid() {
  socket.emit("bid", { team });
}
socket.on("update", data => {
  document.getElementById("playerInfo").innerHTML = "<h3>Player: " + data.player + "</h3><p>Highest Bid: ₹" + data.amount + " by " + data.bidder + "</p><p>Time Left: " + data.time + "s</p>";
});
socket.on("status", message => {
  document.getElementById("bidStatus").innerText = message;
});
socket.on("history", history => {
  let html = "<h4>Player History:</h4><ul>";
  history.forEach(h => {
    html += "<li>" + h.player + ": ₹" + h.amount + " - " + h.bidder + "</li>";
  });
  html += "</ul>";
  document.getElementById("history").innerHTML = html;
});
