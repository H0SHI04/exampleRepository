function init2048() {
  const boardElement = document.getElementById("board2048");
  if (!boardElement) return;

  const scoreElement = document.getElementById("score2048");
  const resetButton = document.getElementById("reset2048");
  let board = [];
  let score = 0;

  function emptyBoard() {
    return Array.from({ length: 4 }, () => Array(4).fill(0));
  }

  function drawBoard() {
    boardElement.innerHTML = "";
    board.flat().forEach((value) => {
      const tile = document.createElement("div");
      tile.className = `tile-2048 tile-${value}`;
      tile.textContent = value || 0;
      boardElement.appendChild(tile);
    });
    scoreElement.textContent = score;
  }

  function addRandomTile() {
    const emptyCells = [];
    board.forEach((row, rowIndex) => {
      row.forEach((value, columnIndex) => {
        if (!value) emptyCells.push([rowIndex, columnIndex]);
      });
    });
    if (!emptyCells.length) return;
    const [row, column] = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    board[row][column] = Math.random() < 0.9 ? 2 : 4;
  }

  function slide(line) {
    const values = line.filter(Boolean);
    for (let i = 0; i < values.length - 1; i += 1) {
      if (values[i] === values[i + 1]) {
        values[i] *= 2;
        score += values[i];
        values.splice(i + 1, 1);
      }
    }
    while (values.length < 4) values.push(0);
    return values;
  }

  function rotateGrid(grid) {
    return grid[0].map((_, index) => grid.map((row) => row[index]).reverse());
  }

  function move(direction) {
    let workingBoard = board.map((row) => [...row]);
    let turns = 0;

    if (direction === "ArrowUp") turns = 3;
    if (direction === "ArrowRight") turns = 2;
    if (direction === "ArrowDown") turns = 1;

    for (let i = 0; i < turns; i += 1) workingBoard = rotateGrid(workingBoard);
    workingBoard = workingBoard.map((row) => slide(row));
    for (let i = 0; i < (4 - turns) % 4; i += 1) workingBoard = rotateGrid(workingBoard);

    if (JSON.stringify(board) !== JSON.stringify(workingBoard)) {
      board = workingBoard;
      addRandomTile();
      drawBoard();
      if (board.flat().includes(2048)) {
        alert("2048 reached. Huge win!");
      }
    }
  }

  function start() {
    score = 0;
    board = emptyBoard();
    addRandomTile();
    addRandomTile();
    drawBoard();
  }

  document.addEventListener("keydown", (event) => {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
      event.preventDefault();
      move(event.key);
    }
  });

  document.querySelectorAll("[data-move]").forEach((button) => {
    button.addEventListener("click", () => move(button.dataset.move));
  });

  resetButton.addEventListener("click", start);
  start();
}

function initSudoku() {
  const boardElement = document.getElementById("sudokuBoard");
  if (!boardElement) return;

  const statusElement = document.getElementById("sudokuStatus");
  const resetButton = document.getElementById("resetSudoku");
  const puzzle = [
    [5, 3, 0, 0, 7, 0, 0, 0, 0],
    [6, 0, 0, 1, 9, 5, 0, 0, 0],
    [0, 9, 8, 0, 0, 0, 0, 6, 0],
    [8, 0, 0, 0, 6, 0, 0, 0, 3],
    [4, 0, 0, 8, 0, 3, 0, 0, 1],
    [7, 0, 0, 0, 2, 0, 0, 0, 6],
    [0, 6, 0, 0, 0, 0, 2, 8, 0],
    [0, 0, 0, 4, 1, 9, 0, 0, 5],
    [0, 0, 0, 0, 8, 0, 0, 7, 9]
  ];

  const solution = [
    [5, 3, 4, 6, 7, 8, 9, 1, 2],
    [6, 7, 2, 1, 9, 5, 3, 4, 8],
    [1, 9, 8, 3, 4, 2, 5, 6, 7],
    [8, 5, 9, 7, 6, 1, 4, 2, 3],
    [4, 2, 6, 8, 5, 3, 7, 9, 1],
    [7, 1, 3, 9, 2, 4, 8, 5, 6],
    [9, 6, 1, 5, 3, 7, 2, 8, 4],
    [2, 8, 7, 4, 1, 9, 6, 3, 5],
    [3, 4, 5, 2, 8, 6, 1, 7, 9]
  ];

  function render() {
    boardElement.innerHTML = "";
    for (let row = 0; row < 9; row += 1) {
      for (let column = 0; column < 9; column += 1) {
        const input = document.createElement("input");
        input.className = "sudoku-cell";
        input.maxLength = 1;
        input.inputMode = "numeric";
        input.dataset.row = row;
        input.dataset.column = column;
        if (puzzle[row][column]) {
          input.value = puzzle[row][column];
          input.disabled = true;
          input.classList.add("fixed");
        }
        boardElement.appendChild(input);
      }
    }
    statusElement.textContent = "In Progress";
  }

  function checkWin() {
    const cells = [...boardElement.querySelectorAll(".sudoku-cell")];
    const solved = cells.every((cell) => Number(cell.value) === solution[cell.dataset.row][cell.dataset.column]);
    if (solved) {
      statusElement.textContent = "Solved!";
      alert("Sudoku complete!");
    }
  }

  boardElement.addEventListener("input", (event) => {
    const cell = event.target;
    if (!cell.classList.contains("sudoku-cell") || cell.disabled) return;
    cell.value = cell.value.replace(/[^1-9]/g, "");
    const row = Number(cell.dataset.row);
    const column = Number(cell.dataset.column);
    const valid = !cell.value || Number(cell.value) === solution[row][column];
    cell.classList.toggle("invalid", !valid);
    checkWin();
  });

  resetButton.addEventListener("click", render);
  render();
}

function initMinesweeper() {
  const boardElement = document.getElementById("minesBoard");
  if (!boardElement) return;

  const mineCountElement = document.getElementById("mineCount");
  const resetButton = document.getElementById("resetMines");
  const size = 8;
  const mineTotal = 10;
  let board = [];
  let flagsLeft = mineTotal;
  let gameOver = false;

  function neighbors(row, column) {
    const cells = [];
    for (let deltaRow = -1; deltaRow <= 1; deltaRow += 1) {
      for (let deltaColumn = -1; deltaColumn <= 1; deltaColumn += 1) {
        if (!deltaRow && !deltaColumn) continue;
        const nextRow = row + deltaRow;
        const nextColumn = column + deltaColumn;
        if (nextRow >= 0 && nextRow < size && nextColumn >= 0 && nextColumn < size) {
          cells.push([nextRow, nextColumn]);
        }
      }
    }
    return cells;
  }

  function buildBoard() {
    flagsLeft = mineTotal;
    gameOver = false;
    board = Array.from({ length: size }, () =>
      Array.from({ length: size }, () => ({
        mine: false,
        revealed: false,
        flagged: false,
        count: 0
      }))
    );

    let placed = 0;
    while (placed < mineTotal) {
      const row = Math.floor(Math.random() * size);
      const column = Math.floor(Math.random() * size);
      if (!board[row][column].mine) {
        board[row][column].mine = true;
        placed += 1;
      }
    }

    for (let row = 0; row < size; row += 1) {
      for (let column = 0; column < size; column += 1) {
        board[row][column].count = neighbors(row, column).filter(([r, c]) => board[r][c].mine).length;
      }
    }
  }

  function render() {
    boardElement.innerHTML = "";
    mineCountElement.textContent = flagsLeft;
    for (let row = 0; row < size; row += 1) {
      for (let column = 0; column < size; column += 1) {
        const cellData = board[row][column];
        const button = document.createElement("button");
        button.className = "mine-cell";
        button.dataset.row = row;
        button.dataset.column = column;

        if (cellData.revealed) {
          button.classList.add("revealed");
          if (cellData.mine) {
            button.classList.add("mine");
            button.textContent = "X";
          } else if (cellData.count) {
            button.textContent = cellData.count;
          }
        } else if (cellData.flagged) {
          button.classList.add("flagged");
          button.textContent = "!";
        }

        boardElement.appendChild(button);
      }
    }
  }

  function reveal(row, column) {
    const cell = board[row][column];
    if (cell.revealed || cell.flagged || gameOver) return;
    cell.revealed = true;
    if (cell.mine) {
      gameOver = true;
      board.flat().forEach((item) => {
        if (item.mine) item.revealed = true;
      });
      render();
      alert("Boom! Try again.");
      return;
    }

    if (cell.count === 0) {
      neighbors(row, column).forEach(([nextRow, nextColumn]) => reveal(nextRow, nextColumn));
    }
  }

  function checkWin() {
    const safeCells = board.flat().filter((cell) => !cell.mine);
    if (safeCells.every((cell) => cell.revealed)) {
      gameOver = true;
      alert("Field cleared!");
    }
  }

  boardElement.addEventListener("click", (event) => {
    const target = event.target;
    if (!target.classList.contains("mine-cell")) return;
    reveal(Number(target.dataset.row), Number(target.dataset.column));
    render();
    checkWin();
  });

  boardElement.addEventListener("contextmenu", (event) => {
    const target = event.target;
    if (!target.classList.contains("mine-cell") || gameOver) return;
    event.preventDefault();
    const cell = board[target.dataset.row][target.dataset.column];
    if (cell.revealed) return;
    cell.flagged = !cell.flagged;
    flagsLeft += cell.flagged ? -1 : 1;
    render();
  });

  resetButton.addEventListener("click", () => {
    buildBoard();
    render();
  });

  buildBoard();
  render();
}

function initHextris() {
  const boardElement = document.getElementById("hexLaneBoard");
  if (!boardElement) return;

  const pieceElement = document.getElementById("hexFallingPiece");
  const scoreElement = document.getElementById("hextrisScore");
  const statusElement = document.getElementById("hextrisStatus");
  const resetButton = document.getElementById("resetHextris");
  const leftButton = document.getElementById("hexLeft");
  const rightButton = document.getElementById("hexRight");
  const laneAngles = [-90, -30, 30, 90, 150, 210];
  const laneDistance = 170;
  const maxStack = 6;
  const colorCount = 4;
  let lanes = [];
  let piece = null;
  let score = 0;
  let timerId = null;
  let ended = false;

  function laneBaseStyle(angle) {
    return `transform: translate(-50%, -100%) rotate(${angle}deg);`;
  }

  function randomColor() {
    return Math.floor(Math.random() * colorCount);
  }

  function spawnPiece() {
    piece = {
      lane: Math.floor(Math.random() * 6),
      color: randomColor(),
      distance: 295,
      speed: 5
    };
  }

  function render() {
    boardElement.innerHTML = "";
    lanes.forEach((lane, laneIndex) => {
      const laneElement = document.createElement("div");
      laneElement.className = "hex-lane";
      laneElement.style.cssText = laneBaseStyle(laneAngles[laneIndex]);

      lane.forEach((color, stackIndex) => {
        const slot = document.createElement("div");
        slot.className = `hex-stack-slot hex-color-${color}`;
        slot.style.bottom = `${laneDistance - stackIndex * 28}px`;
        laneElement.appendChild(slot);
      });

      boardElement.appendChild(laneElement);
    });

    pieceElement.className = `hex-falling-piece hex-color-${piece.color}`;
    pieceElement.style.transform = `translate(-50%, -50%) rotate(${laneAngles[piece.lane]}deg) translateY(-${piece.distance}px)`;
    scoreElement.textContent = score;
  }

  function rotate(delta) {
    if (ended) return;
    if (delta > 0) {
      lanes.unshift(lanes.pop());
    } else {
      lanes.push(lanes.shift());
    }
    render();
  }

  function endGame(message) {
    ended = true;
    clearInterval(timerId);
    statusElement.textContent = message;
  }

  function settlePiece() {
    const lane = lanes[piece.lane];
    if (lane[0] === piece.color) {
      lane.shift();
      score += 20;
      statusElement.textContent = "Combo!";
    } else {
      lane.unshift(piece.color);
      if (lane.length >= maxStack) {
        render();
        endGame("Game Over");
        return;
      }
      statusElement.textContent = "Live";
    }
    spawnPiece();
    render();
  }

  function tick() {
    if (ended) return;
    piece.distance -= piece.speed;
    if (piece.distance <= laneDistance + lanes[piece.lane].length * 28) {
      settlePiece();
    } else {
      render();
    }
  }

  function start() {
    lanes = Array.from({ length: 6 }, () => [randomColor()]);
    score = 0;
    ended = false;
    statusElement.textContent = "Live";
    spawnPiece();
    render();
    clearInterval(timerId);
    timerId = setInterval(tick, 60);
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      rotate(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      rotate(1);
    }
  });

  leftButton?.addEventListener("click", () => rotate(-1));
  rightButton?.addEventListener("click", () => rotate(1));
  resetButton.addEventListener("click", start);
  start();
}

init2048();
initSudoku();
initMinesweeper();
initHextris();
