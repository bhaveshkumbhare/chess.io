/*const express = require("express");
const socket = require('socket.io');
const http = require("http")
const {Chess} = require("chess.js");
const path = require('path');
const { log } = require("console");


const app = express();
const server = http.createServer(app);

const io = socket(server); 
const chess = new Chess();
let player = {};


app.use(express.static(path.join(__dirname, "public")));
app.set('view engine','ejs');

app.get('/', (req,res)=>{
    res.render("index",{title:"Chess Game"});
});

io.on("connection" , function(uniquesocket){
    console.log("connected");
    
    if(!player.white){
    player.white = uniquesocket.id;
    uniquesocket.emit("playerRole","w");
}else if(!player.black) {
    player.black = uniquesocket.id;
    uniquesocket.emit("playerRole","b")
}else {
    uniquesocket.emit("spectatorRole")
}
// send current board to newly connected client
uniquesocket.emit("boardState", chess.fen());


uniquesocket.on("disconnect",function(){
    if(uniquesocket.id === player.white){
        delete player.white;
    }else if(uniquesocket.id === player.black){
        delete player.black;
    }
});

uniquesocket.on("move", (move)=>{
    try{
        if(chess.turn() === 'w' && uniquesocket.id !== player.white) return;

        if(chess.turn()=== 'b' && uniquesocket.id !== player.black) return;

        const result = chess.move(move);

        if(result){
          currentPlayer =chess.turn();
          io.emit("move",move);
          io.emit("boardState", chess.fen());
        }else{
            uniquesocket.emit("invalidMove",move)
        }
    }catch (err){
        console.log(err);
        uniquesocket.emit("invalidMove",move)
    }
})

});
server.listen(3000, function(req,res){
    console.log("Server is Running");
});
*/
const express = require("express");
const socket = require("socket.io");
const http = require("http");
const { Chess } = require("chess.js");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = socket(server);

const chess = new Chess();
const player = {};

app.use(express.static(path.join(__dirname, "public")));
app.set("view engine", "ejs");

app.get("/", (req, res) => {
  res.render("index", { title: "Chess Game" });
});

io.on("connection", (uniquesocket) => {
  console.log("connected:", uniquesocket.id);

  // assign roles
  if (!player.white) {
    player.white = uniquesocket.id;
    uniquesocket.emit("playerRole", "w");
  } else if (!player.black) {
    player.black = uniquesocket.id;
    uniquesocket.emit("playerRole", "b");
  } else {
    uniquesocket.emit("spectatorRole");
  }

  // send board state on join
  uniquesocket.emit("boardState", chess.fen());

  // handle moves
  uniquesocket.on("move", (move) => {
    try {
      if (chess.turn() === "w" && uniquesocket.id !== player.white) return;
      if (chess.turn() === "b" && uniquesocket.id !== player.black) return;

      const result = chess.move(move);

      if (result) {
        io.emit("move", move);
        io.emit("boardState", chess.fen());
      } else {
        uniquesocket.emit("invalidMove", move);
      }
    } catch (err) {
      console.error(err);
      uniquesocket.emit("invalidMove", move);
    }
  });

  // handle disconnect
  uniquesocket.on("disconnect", () => {
    if (uniquesocket.id === player.white) delete player.white;
    if (uniquesocket.id === player.black) delete player.black;
  });
});

server.listen(3000);
