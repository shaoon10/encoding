document.addEventListener('DOMContentLoaded', () => {
    const ROWS = 10;
    const COLS = 17;
    const TIME_LIMIT = 120;
    
    let grid = [];
    let score = 0;
    let timeLeft = TIME_LIMIT;
    let timerInterval = null;
    let isPlaying = false;
    
    let isDragging = false;
    let startCell = null;
    let currentCell = null;

    const gameBoard = document.getElementById('game-board');
    const scoreDisplay = document.getElementById('score');
    const timerDisplay = document.getElementById('timer');
    const startBtn = document.getElementById('start-btn');
    const gameOverModal = document.getElementById('game-over-modal');
    const finalScoreDisplay = document.getElementById('final-score');
    const restartBtn = document.getElementById('restart-btn');
    const selectionBox = document.getElementById('selection-box');

    // Initialize the game
    function init() {
        gameBoard.innerHTML = '';
        grid = [];
        score = 0;
        timeLeft = TIME_LIMIT;
        isPlaying = false;
        isDragging = false;
        
        updateScore(0);
        timerDisplay.textContent = timeLeft;
        gameBoard.classList.add('disabled');
        
        for (let r = 0; r < ROWS; r++) {
            const row = [];
            for (let c = 0; c < COLS; c++) {
                // generate random number 1-9
                const value = Math.floor(Math.random() * 9) + 1;
                const cellObj = { r, c, value, removed: false, el: null };
                
                const cellEl = document.createElement('div');
                cellEl.classList.add('cell');
                cellEl.dataset.r = r;
                cellEl.dataset.c = c;
                
                const span = document.createElement('span');
                span.textContent = value;
                cellEl.appendChild(span);
                
                // Event listeners for dragging
                cellEl.addEventListener('mousedown', (e) => handleMouseDown(e, r, c));
                cellEl.addEventListener('mouseenter', (e) => handleMouseEnter(e, r, c));
                
                gameBoard.appendChild(cellEl);
                cellObj.el = cellEl;
                row.push(cellObj);
            }
            grid.push(row);
        }
        
        // global mouse up to catch drops outside cells
        document.addEventListener('mouseup', handleMouseUp);
    }
    
    function startGame() {
        if (isPlaying) return;
        
        if (grid.length === 0 || timeLeft <= 0) {
            init();
        }
        
        isPlaying = true;
        gameBoard.classList.remove('disabled');
        startBtn.textContent = '게임 중...';
        startBtn.disabled = true;
        
        timerInterval = setInterval(() => {
            timeLeft--;
            timerDisplay.textContent = timeLeft;
            
            if (timeLeft <= 0) {
                endGame();
            }
        }, 1000);
    }
    
    function endGame() {
        isPlaying = false;
        clearInterval(timerInterval);
        gameBoard.classList.add('disabled');
        startBtn.textContent = '게임 시작';
        startBtn.disabled = false;
        
        finalScoreDisplay.textContent = score;
        gameOverModal.classList.remove('hidden');
    }
    
    function updateScore(points) {
        score += points;
        scoreDisplay.textContent = score;
    }
    
    function getSelectedCells(r1, c1, r2, c2) {
        const minR = Math.min(r1, r2);
        const maxR = Math.max(r1, r2);
        const minC = Math.min(c1, c2);
        const maxC = Math.max(c1, c2);
        
        const selected = [];
        for (let r = minR; r <= maxR; r++) {
            for (let c = minC; c <= maxC; c++) {
                selected.push(grid[r][c]);
            }
        }
        return selected;
    }
    
    function renderSelection() {
        // clear previous selection
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                grid[r][c].el.classList.remove('selected');
            }
        }
        
        if (!isDragging || !startCell || !currentCell) {
            selectionBox.classList.add('hidden');
            return;
        }
        
        const minR = Math.min(startCell.r, currentCell.r);
        const maxR = Math.max(startCell.r, currentCell.r);
        const minC = Math.min(startCell.c, currentCell.c);
        const maxC = Math.max(startCell.c, currentCell.c);
        
        const startEl = grid[minR][minC].el;
        const endEl = grid[maxR][maxC].el;
        
        const boardRect = gameBoard.getBoundingClientRect();
        const startRect = startEl.getBoundingClientRect();
        const endRect = endEl.getBoundingClientRect();
        
        selectionBox.style.top = (startRect.top - boardRect.top) + 'px';
        selectionBox.style.left = (startRect.left - boardRect.left) + 'px';
        selectionBox.style.width = (endRect.right - startRect.left) + 'px';
        selectionBox.style.height = (endRect.bottom - startRect.top) + 'px';
        selectionBox.classList.remove('hidden');
        
        const selected = getSelectedCells(startCell.r, startCell.c, currentCell.r, currentCell.c);
        selected.forEach(cell => {
            if (!cell.removed) {
                cell.el.classList.add('selected');
            }
        });
    }
    
    function handleMouseDown(e, r, c) {
        if (!isPlaying || e.button !== 0 || grid[r][c].removed) return;
        isDragging = true;
        startCell = { r, c };
        currentCell = { r, c };
        renderSelection();
        e.preventDefault(); // prevent text selection
    }
    
    function handleMouseEnter(e, r, c) {
        if (!isDragging || !isPlaying) return;
        currentCell = { r, c };
        renderSelection();
    }
    
    function showFloatingScore(amount, x, y) {
        const floatEl = document.createElement('div');
        floatEl.classList.add('floating-score');
        floatEl.textContent = '+' + amount;
        floatEl.style.left = x + 'px';
        floatEl.style.top = y + 'px';
        
        gameBoard.parentElement.appendChild(floatEl);
        
        setTimeout(() => {
            floatEl.remove();
        }, 1000);
    }
    
    function handleMouseUp(e) {
        if (!isDragging || !isPlaying) return;
        isDragging = false;
        
        if (startCell && currentCell) {
            const minR = Math.min(startCell.r, currentCell.r);
            const maxR = Math.max(startCell.r, currentCell.r);
            const minC = Math.min(startCell.c, currentCell.c);
            const maxC = Math.max(startCell.c, currentCell.c);
            
            const startEl = grid[minR][minC].el;
            const endEl = grid[maxR][maxC].el;
            
            const selected = getSelectedCells(startCell.r, startCell.c, currentCell.r, currentCell.c);
            let sum = 0;
            let count = 0;
            
            selected.forEach(cell => {
                if (!cell.removed) {
                    sum += cell.value;
                    count++;
                }
            });
            
            if (sum === 10) {
                // Success!
                selected.forEach(cell => {
                    if (!cell.removed) {
                        cell.removed = true;
                        cell.el.classList.add('removed');
                        cell.el.classList.remove('selected'); // clean up
                        
                        // Respawn new random number after pop-out animation
                        setTimeout(() => {
                            cell.value = Math.floor(Math.random() * 9) + 1;
                            const span = cell.el.querySelector('span');
                            if (span) span.textContent = cell.value;
                            
                            cell.removed = false;
                            cell.el.classList.remove('removed');
                            cell.el.classList.add('pop-in');
                            
                            // Cleanup class after animation
                            setTimeout(() => {
                                cell.el.classList.remove('pop-in');
                            }, 400);
                        }, 250);
                    }
                });
                
                // Add score
                const scoreGained = count * 10;
                updateScore(scoreGained);
                
                // Show floating text effect at the center of selection
                const boardRect = gameBoard.getBoundingClientRect();
                const startRect = startEl.getBoundingClientRect();
                const endRect = endEl.getBoundingClientRect();
                const centerX = (startRect.left + endRect.right) / 2 - boardRect.left;
                const centerY = (startRect.top + endRect.bottom) / 2 - boardRect.top;
                
                showFloatingScore(scoreGained, centerX, centerY);
                
            } else {
                // Failed, just clear selection
                selected.forEach(cell => {
                    cell.el.classList.remove('selected');
                });
            }
        }
        
        startCell = null;
        currentCell = null;
        renderSelection();
    }

    startBtn.addEventListener('click', startGame);
    restartBtn.addEventListener('click', () => {
        gameOverModal.classList.add('hidden');
        init();
        startGame();
    });

    // Prevent default drag behaviors
    gameBoard.addEventListener('dragstart', (e) => e.preventDefault());

    // Init on load
    init();
});
