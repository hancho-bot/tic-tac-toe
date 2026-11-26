
// GAMEBOARD MODULE
// Handles the game's board and marker placement

const gameboard = (() => {
  const board = ['', '', '', '', '', '', '', '', ''];

  // Returns a copy of the current board
  function getBoard() {
    return board.slice();
  }

  // Places a marker if the selected square is empty
  function placeMarker(index, marker) {
    if (board[index] === '') {
      board[index] = marker;
      return true;
    }

    return false;
  }

  // Clears all squares
  function resetBoard() {
    board.forEach((e, index) => {
      board[index] = '';
    });
  }

  return {
    getBoard,
    placeMarker,
    resetBoard
  };
})();


// PLAYER FACTORY
// Creates player objects with a name and marker

function createPlayer(name, marker) {
  return {
    name,
    marker
  };
}


// GAME CONTROLLER MODULE
// Handles turns, wins, draws and game state

const gameController = (() => {
  let winner = null;

  let players = [
    createPlayer('Player 1', 'X'),
    createPlayer('Player 2', 'O')
  ];

  let currentPlayer = players[0];
  let isGameOver = false;
  let hasGameStarted = false;

  // All possible winning combinations on the board
  const winningCombinations = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
  ];

  // Checks whether the current player has a winning combination
  function checkForWin() {
    const currentBoard = gameboard.getBoard();

    return winningCombinations.some((combination) => {
      return combination.every((index) => {
        return currentBoard[index] === currentPlayer.marker;
      });
    });
  }

  // Checks whether all squares are occupied
  function checkForDraw() {
    const currentBoard = gameboard.getBoard();

    return currentBoard.every((square) => square !== '');
  }

  // Handles a player's turn
  function playTurn(index) {
    // Prevents moves before starting or after the game ends
    if (!hasGameStarted || isGameOver) return;

    // Attempts to place the current player's marker
    const isSuccessful = gameboard.placeMarker(
      index,
      currentPlayer.marker
    );

    // Stops if the selected square is already occupied
    if (!isSuccessful) return;

    // Checks whether the current player has won
    if (checkForWin()) {
      isGameOver = true;
      winner = currentPlayer.name;
      return;
    }

    // Checks whether the game ended in a draw
    if (checkForDraw()) {
      isGameOver = true;
      return;
    }

    // Switches to the other player
    currentPlayer = currentPlayer === players[0]
      ? players[1]
      : players[0];
  }

  // Initializes a new game using the entered player names
  function startGame(name1, name2) {
    players = [
      createPlayer(name1 || 'Player 1', 'X'),
      createPlayer(name2 || 'Player 2', 'O')
    ];

    hasGameStarted = true;
    restartGame();
  }

  // Resets the current game while keeping it active
  function restartGame() {
    gameboard.resetBoard();
    currentPlayer = players[0];
    winner = null;
    isGameOver = false;
  }

  return {
    playTurn,
    startGame,
    restartGame,
    getCurrentPlayer: () => currentPlayer,
    getGameOver: () => isGameOver,
    getWinner: () => winner,
    getGameStarted: () => hasGameStarted
  };
})();


// DISPLAY CONTROLLER MODULE
// Handles DOM interaction and updates the UI

const displayController = (() => {

  // Selects the necessary HTML elements
  const gameBoardElement = document.querySelector('.game-board');
  const cells = document.querySelectorAll('.cell');
  const gameStatus = document.querySelector('.game-status');

  const startButton = document.querySelector('.start-btn');
  const restartButton = document.querySelector('.restart-btn');

  const playerOneInput = document.querySelector('#player-one');
  const playerTwoInput = document.querySelector('#player-two');

  // Displays the current gameboard in the browser
  function renderBoard() {
    const board = gameboard.getBoard();

    cells.forEach((cell, index) => {
      cell.textContent = board[index];
    });
  }

  // Updates the message displayed above the board
  function changeGameStatus() {
    const currentPlayer = gameController.getCurrentPlayer();
    const winner = gameController.getWinner();

    // Displays a waiting message before the game starts
    if (!gameController.getGameStarted()) {
      gameStatus.textContent = 'Press Start to play!';
      return;
    }

    // Displays the winner's name
    if (winner) {
      gameStatus.textContent = `${winner} wins!`;
    }

    // Displays a draw message
    else if (gameController.getGameOver()) {
      gameStatus.textContent = "It's a draw!";
    }

    // Displays whose turn it is
    else {
      gameStatus.textContent = `${currentPlayer.name}'s Turn`;
    }
  }

  // Handles clicks on the gameboard using event delegation
  gameBoardElement.addEventListener('click', (event) => {
    const cell = event.target.closest('.cell');

    // Ignores clicks outside the cells
    if (!cell) return;

    const index = Number(cell.dataset.index);

    gameController.playTurn(index);

    renderBoard();
    changeGameStatus();
  });

  // Starts a new game using the names entered by the players
  startButton.addEventListener('click', () => {
    const name1 = playerOneInput.value.trim();
    const name2 = playerTwoInput.value.trim();

    gameController.startGame(name1, name2);

    renderBoard();
    changeGameStatus();
  });

  // Restarts the game if a game has already started
  restartButton.addEventListener('click', () => {
    if (!gameController.getGameStarted()) return;

    gameController.restartGame();

    renderBoard();
    changeGameStatus();
  });

  // Sets the initial screen when the page loads
  renderBoard();
  changeGameStatus();

  return {
    renderBoard,
    changeGameStatus
  };

})();
