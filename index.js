const { log } = require('console');
const express = require('express');
const app = express();
const server = require('http').createServer(app)
const io = require("socket.io")(server, {cors: { origin: "*",}})

server.listen(8080, () => {
  console.log("Server running...")
});

let clientNo = 0;
var playerCount = 0;
const socketRoomMap = new Map();

io.on('connection', (socket) => {

  console.log('A user connected', socket.id);

  clientNo++;
  playerCount++;

  const roomNo = Math.round(clientNo / 2);
  socket.join(roomNo)
  socketRoomMap.set(socket.id, roomNo);

  socket.emit('serverMsg', roomNo, playerCount)

  console.log(playerCount)

  if (playerCount == 2) {
    playerCount = 0;
  }


  io.in(roomNo).fetchSockets().then((socketsInRoom) => {

    if (socketsInRoom.length == 2) {
      
      console.log('Got 2 players');
      
      io.to(roomNo).emit('canStart', true);
    }
  });

  socket.on('started', (started) => {
    if (started) {
      io.to(roomNo).emit('playerJoined', true)
    } 
  }) 
  

  socket.on('sendTurn', (turn) => {


    if (turn == 1) {
      var newTurn = 2
      io.to(roomNo).emit('getTurn', newTurn)
    } else if (turn == 2) {
      var newTurn = 1
      io.to(roomNo).emit('getTurn', newTurn)
    }


    console.log('turn is ' + newTurn)
  })
  

  socket.on('madeMove', (buttonId, buttonColor, buttonValue, callback) => {
    
    socket.to(roomNo).emit('playersMove', buttonId, buttonColor, buttonValue)
    console.log('recieved data for player moving:', buttonId, buttonColor, buttonValue)

    if (callback) callback();
  })

  

});

// Regular Websockets

// const WebSocket = require('ws')
// const server = new WebSocket.Server({ port: '8080' })

// server.on('connection', socket => { 

//   socket.on('message', message => {

//     socket.send(`Roger that! ${message}`);

//   });

// });


 
