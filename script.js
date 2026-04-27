// PLAYER FACTORY
function Player(name, marker) {
  return { name, marker };
}

// GAMEBOARD MODULE
const Gameboard = (() => {
  let board = ["", "", "", "", "", "", "", "", ""];

  const getBoard = () => board;

  const placeMark = (index, marker) => {
    if (board[index] !== "") return false;

    board[index] = marker;
    return true;
  };

  const reset = () => {
    board = ["", "", "", "", "", "", "", "", ""];
  };

  return { getBoard, placeMark, reset };
})();

// DISPLAY CONTROLLER MODULE
const DisplayController = (() => {
  const cells = document.querySelectorAll(".cell");
  const status = document.getElementById("status");

  const render = () => {
    const board = Gameboard.getBoard();

    cells.forEach((cell, index) => {
      cell.textContent = board[index];

      // remove all classes before repainting
      cell.classList.remove("x-cell", "o-cell", "win-cell");

      if (board[index] === "X") {
        cell.classList.add("x-cell");
      }

      if (board[index] === "O") {
        cell.classList.add("o-cell");
      }
    });
  };

  const setStatus = (message) => {
    status.textContent = message;
  };

  // upgraded staggered winner animation
  const highlightWinner = (combo) => {
    combo.forEach((index, i) => {
      setTimeout(() => {
        cells[index].classList.add("win-cell");
      }, i * 220);
    });
  };

  return { render, setStatus, highlightWinner };
})();

// GAME CONTROLLER MODULE
const GameController = (() => {
  let player1;
  let player2;
  let currentPlayer;
  let gameOver = false;

  const winningCombos = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];

  const startGame = (name1, name2) => {
    player1 = Player(name1 || "Player 1", "X");
    player2 = Player(name2 || "Player 2", "O");

    currentPlayer = player1;
    gameOver = false;

    Gameboard.reset();
    DisplayController.render();
    DisplayController.setStatus(`${currentPlayer.name}'s turn`);
  };

  // FIXED: return winning combo instead of true/false
  const checkWinner = () => {
    const board = Gameboard.getBoard();

    for (let combo of winningCombos) {
      const won = combo.every((index) => board[index] === currentPlayer.marker);

      if (won) return combo;
    }

    return null;
  };

  const checkTie = () => {
    return Gameboard.getBoard().every((cell) => cell !== "");
  };

  const switchPlayer = () => {
    currentPlayer = currentPlayer === player1 ? player2 : player1;
  };

  const playRound = (index) => {
    if (gameOver) return;

    const success = Gameboard.placeMark(index, currentPlayer.marker);

    if (!success) return;

    DisplayController.render();

    // FIXED
    const winningCombo = checkWinner();

    if (winningCombo) {
      DisplayController.highlightWinner(winningCombo);
      DisplayController.setStatus(`${currentPlayer.name} wins!`);
      gameOver = true;
      return;
    }

    if (checkTie()) {
      DisplayController.setStatus("It's a tie!");
      gameOver = true;
      return;
    }

    switchPlayer();
    DisplayController.setStatus(`${currentPlayer.name}'s turn`);
  };

  return { startGame, playRound };
})();

// EVENT LISTENERS
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const cells = document.querySelectorAll(".cell");

startBtn.addEventListener("click", () => {
  const name1 = document.getElementById("player1").value;
  const name2 = document.getElementById("player2").value;

  GameController.startGame(name1, name2);
});

restartBtn.addEventListener("click", () => {
  const name1 = document.getElementById("player1").value;
  const name2 = document.getElementById("player2").value;

  GameController.startGame(name1, name2);
});

cells.forEach((cell) => {
  cell.addEventListener("click", () => {
    const index = Number(cell.dataset.index);
    GameController.playRound(index);
  });
});
