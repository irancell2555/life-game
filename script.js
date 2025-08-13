document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');

    const resolution = 10;
    canvas.width = 800;
    canvas.height = 600;

    const COLS = canvas.width / resolution;
    const ROWS = canvas.height / resolution;

    const ALIVE_COLOR = '#4CAF50';
    const DEAD_COLOR = '#222';

    let isRunning = false;
    let animationFrameId;

    function createGrid() {
        return new Array(COLS).fill(null)
            .map(() => new Array(ROWS).fill(0));
    }

    let grid = createGrid();

    function randomizeGrid() {
        for (let col = 0; col < COLS; col++) {
            for (let row = 0; row < ROWS; row++) {
                grid[col][row] = Math.floor(Math.random() * 2);
            }
        }
    }

    function drawGrid() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let col = 0; col < COLS; col++) {
            for (let row = 0; row < ROWS; row++) {
                const cell = grid[col][row];
                ctx.beginPath();
                ctx.rect(col * resolution, row * resolution, resolution, resolution);
                ctx.fillStyle = cell ? ALIVE_COLOR : DEAD_COLOR;
                ctx.fill();
                // ctx.stroke(); // Optional: to see grid lines
            }
        }
    }

    function computeNextGeneration() {
        const nextGrid = createGrid();

        for (let col = 0; col < COLS; col++) {
            for (let row = 0; row < ROWS; row++) {
                const cell = grid[col][row];
                let numNeighbors = 0;

                for (let i = -1; i < 2; i++) {
                    for (let j = -1; j < 2; j++) {
                        if (i === 0 && j === 0) {
                            continue;
                        }
                        const x_cell = col + i;
                        const y_cell = row + j;

                        // Check boundaries (toroidal grid)
                        const periodic_x = (x_cell + COLS) % COLS;
                        const periodic_y = (y_cell + ROWS) % ROWS;

                        numNeighbors += grid[periodic_x][periodic_y];
                    }
                }

                // Apply Conway's Game of Life rules
                if (cell === 1 && numNeighbors < 2) {
                    nextGrid[col][row] = 0;
                } else if (cell === 1 && (numNeighbors === 2 || numNeighbors === 3)) {
                    nextGrid[col][row] = 1;
                } else if (cell === 1 && numNeighbors > 3) {
                    nextGrid[col][row] = 0;
                } else if (cell === 0 && numNeighbors === 3) {
                    nextGrid[col][row] = 1;
                } else {
                    nextGrid[col][row] = cell;
                }
            }
        }
        return nextGrid;
    }

    function gameLoop() {
        if (!isRunning) {
            cancelAnimationFrame(animationFrameId);
            return;
        }

        grid = computeNextGeneration();
        drawGrid();
        animationFrameId = requestAnimationFrame(gameLoop);
    }

    // --- Initial Setup ---
    randomizeGrid();
    drawGrid();

    // --- Control Logic ---
    const startStopBtn = document.getElementById('startStopBtn');
    const randomizeBtn = document.getElementById('randomizeBtn');
    const clearBtn = document.getElementById('clearBtn');

    startStopBtn.addEventListener('click', () => {
        isRunning = !isRunning;
        if (isRunning) {
            startStopBtn.textContent = 'Stop';
            gameLoop();
        } else {
            startStopBtn.textContent = 'Start';
        }
    });

    randomizeBtn.addEventListener('click', () => {
        isRunning = false;
        startStopBtn.textContent = 'Start';
        randomizeGrid();
        drawGrid();
    });

    clearBtn.addEventListener('click', () => {
        isRunning = false;
        startStopBtn.textContent = 'Start';
        grid = createGrid();
        drawGrid();
    });

    canvas.addEventListener('click', (event) => {
        if (isRunning) return; // Prevent editing while running

        const rect = canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const col = Math.floor(x / resolution);
        const row = Math.floor(y / resolution);

        if (col >= 0 && col < COLS && row >= 0 && row < ROWS) {
            grid[col][row] = grid[col][row] ? 0 : 1;
            drawGrid();
        }
    });
});
