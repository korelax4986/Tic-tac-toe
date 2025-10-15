// Connect to the server (use http or the default origin when serving pages from same host).
// If your server is running on a different host/port, update the URL (example: 'http://localhost:8082').
// Always listen for 'message' events from the server


const singlePlayer = document.getElementById('Single-player');
const multiPlayer = document.getElementById('Multi-player');
const goToMenu = document.getElementById('goToMenu');

function checkWinnerAndUpdateTitle() {
    const allButtons = document.querySelectorAll('.buttons');
    const title = document.getElementById('Title');

    if (checkWin(allButtons, 'X')) {
        title.textContent = 'X is winner!';
        title.style.color = 'red';
        disableBoard();
    } else if (checkWin(allButtons, 'O')) {
        title.textContent = 'O is winner!';
        title.style.color = 'blue';
        disableBoard();
    } else if ([...allButtons].every(btn => btn.textContent === 'X' || btn.textContent === 'O')) {
        title.textContent = 'Draw!';
        title.style.color = 'black';
        disableBoard();
    }
}

function disableBoard() {
    const buttons = document.querySelectorAll('.buttons');
    buttons.forEach(button => button.disabled = true);
}

function checkWin(allButtons, player) {
    return (
        (allButtons[0].textContent === player && allButtons[1].textContent === player && allButtons[2].textContent === player) ||
        (allButtons[3].textContent === player && allButtons[4].textContent === player && allButtons[5].textContent === player) ||
        (allButtons[6].textContent === player && allButtons[7].textContent === player && allButtons[8].textContent === player) ||
        (allButtons[0].textContent === player && allButtons[3].textContent === player && allButtons[6].textContent === player) ||
        (allButtons[1].textContent === player && allButtons[4].textContent === player && allButtons[7].textContent === player) ||
        (allButtons[2].textContent === player && allButtons[5].textContent === player && allButtons[8].textContent === player) ||
        (allButtons[0].textContent === player && allButtons[4].textContent === player && allButtons[8].textContent === player) ||
        (allButtons[2].textContent === player && allButtons[4].textContent === player && allButtons[6].textContent === player)
    );
};

if (goToMenu) {
    goToMenu.addEventListener('click', function () {
        window.location.reload();
    });
}

if (singlePlayer) {
    singlePlayer.addEventListener('click', function () {

        document.querySelector('.boardAndAll').style.display = 'flex';
        document.querySelector('.menu').style.display = 'none';
        document.querySelector('.Board').style.display = 'block';

        const buttons = document.querySelectorAll('.buttons');
        let currentPlayer = 1; // 1 for X, 2 for O
        let turn = 1;
        const title = document.getElementById('Title');

        const allButtons = Array.from(buttons);

        buttons.forEach((button) => {
            button.disabled = false
            button.addEventListener('click', function () {
                if (button.textContent === 'X' || button.textContent === 'O') {
                    return; // Ignore clicks on already marked buttons
                }

                if (currentPlayer === 1) {
                    button.textContent = 'X'; // Player's move
                    button.style.color = 'red';
                    currentPlayer = 2;
                    turn += 1;
                } else if (currentPlayer === 2) {
                    // Simple AI for O's move
                    button.textContent = 'O';
                    button.style.color = 'blue';
                    currentPlayer = 1;
                    turn += 1;
                }

                if (turn > 4) {
                    if (checkWin(allButtons, 'X')) {
                        title.textContent = 'X is winner!';
                        title.style.color = 'red';
                        buttons.forEach((button) => {
                            button.disabled = true;
                        });
                    }

                    if (checkWin(allButtons, 'O')) {
                        title.textContent = 'O is winner!';
                        title.style.color = 'blue';
                        buttons.forEach((button) => {
                            button.disabled = true;
                        });
                    }
                } // end if(turn > 4)
            }); // end button.addEventListener
        }); // end buttons.forEach
    }); // end singlePlayer.addEventListener
} // end if(singlePlayer)

if (multiPlayer) {
    multiPlayer.addEventListener('click', function () {

        document.querySelector('.menu').style.display = 'none';
        document.querySelector('.Multi-player').style.display = 'flex';
       
        // create the socket once and attach handlers
        const socket = io("http://localhost:8080");

        const name = document.getElementById('nameInput');
        const play = document.getElementById('play');
    
        var clientRoom;
        var mainPlayer;
        
        var canStart = false;
        var gameStarted = false;

        socket.on('serverMsg', (roomNo, playerNumber) => {
            console.log("The room I am in is", roomNo)
            if (playerNumber == 1) {
                mainPlayer = 1;
                console.log('your player one')
            } else {
                mainPlayer = 2;
                console.log('your player two')
            }
        })

        socket.on ('canStart', (canStartNow) => {

            canStart = canStartNow;
            socket.emit('started', true)

            socket.on('playerJoined', (gameStartedNow) => {
                if (gameStartedNow) {
                    gameStarted = true
                }
                else {
                    gameStarted = false;
                }

                })

                if (gameStarted) {
                    alert('Join the game now')
                }
                else {
                    alert('Can play now')
                }
            }) 

        

        

        play.addEventListener('click', function () {

            if (!canStart) {
                alert('Waiting for another player')
            }
            else if (canStart) {
                alert('Started')
                

                const boardAndAll = document.querySelector('.boardAndAll');
                const firstHalf = document.querySelector('#firstHalf');
                const board = document.querySelector('.Board');
                const multiPlayer = document.querySelector('.Multi-player');

                boardAndAll.style.display = 'flex';
                board.style.display = 'flex';
                multiPlayer.style.display = 'none';

                var turn = 1;

                if (mainPlayer == 1) {
                    document.querySelector('#Title').textContent = 'Your X';
                
                    const buttons = document.querySelectorAll('.buttons') 
                    buttons.forEach((button) => {
                        button.addEventListener('click', function(event) {;

                            if (turn == 1) {

                                document.querySelector('#Title').textContent = 'Your X';

                                const clickedButtonId = event.target.id;
                                const buttonColor = 'red';
                                const buttonValue = 'X';

                                if (document.getElementById(clickedButtonId).textContent == 'O' || document.getElementById(clickedButtonId).textContent == 'X') {

                                        alert('Cant take an allready taken square')

                                } else {
                        
                                    socket.emit('madeMove', clickedButtonId, buttonColor, buttonValue)

                                    document.getElementById(clickedButtonId).style.color = buttonColor;
                                    document.getElementById(clickedButtonId).textContent = buttonValue;

                                    socket.emit('sendTurn', turn)

                                    socket.on('getTurn', (turnGiven) => {
                                    turn = turnGiven;
                                    console.log('turn is ' + turn)
                                    })

                                    socket.on('playersMove', (buttonId, buttonColor, buttonValue) => {
                                        document.getElementById(buttonId).style.color = buttonColor;
                                        document.getElementById(buttonId).textContent = buttonValue;
                                        console.log('I got message of player moving')
                                        checkWinnerAndUpdateTitle();
                                    });   
                                    checkWinnerAndUpdateTitle(); 
                                }
                            } else {
                                alert('Wait for your turn')
                            }
                        })   
                    })
                }
                else if (mainPlayer == 2) {

                    document.querySelector('#Title').textContent = 'Your O';
                
                    socket.on('playersMove', (buttonId, buttonColor, buttonValue) => {
                        document.getElementById(buttonId).style.color = buttonColor;
                        document.getElementById(buttonId).textContent = buttonValue;
                        console.log('I got message of player moving')

                        socket.on('getTurn', (turnGiver) => {
                            turn = turnGiver
                            console.log('Turn is ' + turn)
                        })
                    })
                    
                    const buttons = document.querySelectorAll('.buttons') 
                    buttons.forEach((button) => {
                    button.addEventListener('click', function(event) {;
                                if (turn == 2) {   

                                    document.querySelector('#Title').textContent = 'Your O';

                                    const clickedButtonId = event.target.id;
                                    const buttonColor = 'blue';
                                    const buttonValue = 'O';

                                    if (document.getElementById(clickedButtonId).textContent == 'O' || document.getElementById(clickedButtonId).textContent == 'X') {
                                        alert('Cant take an allready taken square')
                                    } else {
                        
                                        socket.emit('madeMove', clickedButtonId, buttonColor, buttonValue)

                                        document.getElementById(clickedButtonId).style.color = buttonColor;
                                        document.getElementById(clickedButtonId).textContent = buttonValue;

                                        socket.emit('sendTurn', turn)

                                        socket.on('playersMove', (buttonId, buttonColor, buttonValue) => {
                                            document.getElementById(buttonId).style.color = buttonColor;
                                            document.getElementById(buttonId).textContent = buttonValue;
                                            checkWinnerAndUpdateTitle();
                                        });

                                        checkWinnerAndUpdateTitle();
                                    
                                    }  
                                } else {
                                    alert('Wait for your turn')
                                }
                            })
                        })
                    } 
                }
            })
        })
    }


       