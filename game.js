// 🎮 Epic Tic Tac Toe Game Logic with AI - ENHANCED VERSION! ✨🚀

class TicTacToeGame {
    constructor() {
        // Game mode properties
        this.gameMode = 'classic';
        this.boardSize = 3;
        this.winLength = 3;
        this.timeLimit = null;
        this.timer = null;
        this.timeLeft = 0;

        // Adaptive difficulty
        this.performanceScore = 0;
        this.adaptiveMode = true; // Always on for better experience
        this.adaptiveSensitivity = 0.05; // Sensitivity multiplier for adaptive difficulty

        // Game state
        this.board = Array(this.boardSize * this.boardSize).fill('');
        this.currentPlayer = 'X';
        this.aiPlayer = 'O';
        this.gameActive = true;
        this.difficulty = 'medium';
        this.scores = { wins: 0, losses: 0, ties: 0 };
        this.winningLine = [];

        // 🎮 Game Progress State
        this.moveCount = 0;
        this.maxMovesThisGame = this.boardSize * this.boardSize;

        // 🚫 Difficulty Change Prevention
        this.pendingDifficulty = null;
        this.canChangeDifficulty = true;
        this.difficultyChangeDelay = 2000; // 2 seconds after game starts

        // DOM elements
        this.gameBoard = document.getElementById('gameBoard');
        this.cells = []; // Will be populated dynamically
        this.turnIndicator = document.getElementById('current-turn');
        this.winsDisplay = document.getElementById('wins');
        this.lossesDisplay = document.getElementById('losses');
        this.tiesDisplay = document.getElementById('ties');
        this.difficultySelect = document.getElementById('difficulty');
        this.modal = document.getElementById('resultModal');
        this.resultTitle = document.getElementById('resultTitle');
        this.resultMessage = document.getElementById('resultMessage');
        this.confettiContainer = document.getElementById('confettiContainer');
        this.difficultyModal = document.getElementById('difficultyModal');
        this.gameModeSelect = document.getElementById('gameMode');
        this.timerDisplay = document.getElementById('timer');

        // Generate win patterns
        this.generateWinPatterns();
        this.setMaxDepth();
        this.regenerateBoard();
        
        this.initializeGame();
        this.loadScores();
        this.setupEventListeners();
        this.setupKeyboardControls();

        this.playSound('gameStart');

        // Register service worker for PWA
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('sw.js')
                .then(registration => console.log('SW registered'))
                .catch(error => console.log('SW registration failed'));
        }

        // PWA install prompt
        this.deferredPrompt = null;
        this.installBtn = document.getElementById('installBtn');

        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            this.deferredPrompt = e;
            this.installBtn.style.display = 'block';
        });

        this.installBtn.addEventListener('click', () => {
            if (this.deferredPrompt) {
                this.deferredPrompt.prompt();
                this.deferredPrompt.userChoice.then((choiceResult) => {
                    if (choiceResult.outcome === 'accepted') {
                        console.log('User accepted the install prompt');
                    }
                    this.deferredPrompt = null;
                    this.installBtn.style.display = 'none';
                });
            }
        });
    }
    

    

    

    

    

    
    // 🎯 Initialize the game
    initializeGame() {
        this.updateDisplay();
        this.addClickEffects();
    }
    
    // 🎮 Setup event listeners
    setupEventListeners() {
        // Cell clicks
        this.cells.forEach((cell, index) => {
            cell.addEventListener('click', () => this.handleCellClick(index));
        });
        
        // Difficulty change with prevention logic
        this.difficultySelect.addEventListener('change', (e) => {
            this.handleDifficultyChange(e.target.value);
            // Show/hide controls
            const customControls = document.getElementById('customDifficultyControls');
            const adaptiveStats = document.getElementById('adaptiveStats');
            if (e.target.value === 'custom') {
                customControls.style.display = 'block';
                adaptiveStats.style.display = 'none';
            } else if (e.target.value === 'adaptive') {
                customControls.style.display = 'none';
                adaptiveStats.style.display = 'block';
            } else {
                customControls.style.display = 'none';
                adaptiveStats.style.display = 'none';
            }
        });

        // Custom difficulty slider
        const optimalSlider = document.getElementById('optimalSlider');
        const optimalValue = document.getElementById('optimalValue');
        optimalSlider.addEventListener('input', (e) => {
            optimalValue.textContent = e.target.value;
        });

        // Adaptive sensitivity slider
        const sensitivitySlider = document.getElementById('sensitivitySlider');
        const sensitivityValue = document.getElementById('sensitivityValue');
        sensitivitySlider.addEventListener('input', (e) => {
            sensitivityValue.textContent = e.target.value;
            this.adaptiveSensitivity = parseInt(e.target.value) / 100; // Convert to decimal (e.g., 5% = 0.05)
        });
        
        // Buttons
        document.getElementById('aiFirstBtn').addEventListener('click', () => this.aiFirstMove());
        document.getElementById('newGameBtn').addEventListener('click', () => this.resetGame());
        document.getElementById('playAgainBtn').addEventListener('click', () => this.resetGame());
        document.getElementById('closeModalBtn').addEventListener('click', () => this.closeModal());

        // Difficulty info
        document.getElementById('difficultyInfo').addEventListener('click', () => this.showDifficultyModal());
        document.getElementById('closeDifficultyModalBtn').addEventListener('click', () => this.closeDifficultyModal());
        this.difficultyModal.addEventListener('click', (e) => {
            if (e.target === this.difficultyModal) {
                this.closeDifficultyModal();
            }
        });

        // Game mode change
        this.gameModeSelect.addEventListener('change', (e) => {
            this.changeGameMode(e.target.value);
        });
        
        // Modal close on outside click
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.closeModal();
            }
        });
    }
    
    // 🚫 Handle Difficulty Change with Prevention Logic
    handleDifficultyChange(newDifficulty) {
        if (!this.gameActive) {
            // Game is not active, allow immediate change
            this.applyDifficultyChange(newDifficulty);
            this.showNotification('Difficulty changed successfully! ✨', 'success');
        } else {
            // Game is active, queue the change
            this.queueDifficultyChange(newDifficulty);
        }
    }
    
    // 📋 Queue Difficulty Change
    queueDifficultyChange(newDifficulty) {
        this.pendingDifficulty = newDifficulty;
        this.canChangeDifficulty = false;
        
        // Update UI to show pending state
        this.difficultySelect.classList.add('pending');
        this.difficultySelect.classList.add('disabled');
        this.difficultySelect.setAttribute('data-tooltip', `Difficulty will change to ${newDifficulty} after this game!`);
        
        this.showNotification(`🎯 Difficulty change queued! It will apply after this game ends.`, 'info');
        
        // Set timer to re-enable changes after delay
        setTimeout(() => {
            this.canChangeDifficulty = true;
            if (this.pendingDifficulty === newDifficulty) {
                this.difficultySelect.classList.remove('pending');
            }
        }, this.difficultyChangeDelay);
    }
    
    // ✅ Apply Difficulty Change
    applyDifficultyChange(newDifficulty) {
        this.difficulty = newDifficulty;
        this.difficultySelect.value = newDifficulty;
        this.difficultySelect.classList.remove('disabled', 'pending');
        this.difficultySelect.removeAttribute('data-tooltip');
        this.pendingDifficulty = null;
        this.updateDisplay();
        this.saveScores();
    }
    
    // 🔔 Show Notification
    showNotification(message, type = 'info') {
        // Remove existing notification
        const existingNotification = document.querySelector('.difficulty-notification');
        if (existingNotification) {
            existingNotification.remove();
        }
        
        // Create new notification
        const notification = document.createElement('div');
        notification.className = 'difficulty-notification';
        notification.textContent = message;
        
        // Style based on type
        switch (type) {
            case 'success':
                notification.style.background = 'rgba(0, 255, 0, 0.9)';
                break;
            case 'info':
                notification.style.background = 'rgba(0, 150, 255, 0.9)';
                break;
            case 'warning':
                notification.style.background = 'rgba(255, 165, 0, 0.9)';
                break;
        }
        
        document.body.appendChild(notification);
        
        // Show notification
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        // Auto-hide after 4 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 4000);
    }
    
    // ⌨️ Setup keyboard controls
    setupKeyboardControls() {
        document.addEventListener('keydown', (e) => {
            if (!this.gameActive) return;
            
            const keyMap = {
                '1': 0, '2': 1, '3': 2,
                '4': 3, '5': 4, '6': 5,
                '7': 6, '8': 7, '9': 8
            };
            
            if (keyMap.hasOwnProperty(e.key)) {
                const index = keyMap[e.key];
                if (this.board[index] === '' && this.currentPlayer === 'X') {
                    this.handleCellClick(index);
                }
            } else if (e.key === 'r' || e.key === 'R') {
                this.resetGame();
            }
        });
    }
    
    // 🎯 Handle cell click
    handleCellClick(index) {
        if (!this.gameActive || this.board[index] !== '' || this.currentPlayer === 'O') {
            return;
        }

        // Check if time is up for timed modes
        if (this.timeLimit && this.timeLeft <= 0) {
            this.endGameByTimeout();
            return;
        }

        // Start timer on first move if it's a timed mode
        if (this.moveCount === 0 && this.timeLimit && !this.timer) {
            this.startTimer();
        }

        this.makeMove(index, 'X');
        this.playSound('click');

        if (this.checkGameEnd()) return;

        // AI turn after a delay (impossible is instant!)
        const aiDelay = this.difficulty === 'impossible' ? 0 : 500;
        setTimeout(() => {
            this.aiMove();
        }, aiDelay);
    }
    
    // 🤖 AI Move logic with adaptive difficulty
    aiMove() {
        let baseOptimal;

        switch (this.difficulty) {
            case 'easy':
                moveIndex = this.getSmartEasyMove();
                this.makeMove(moveIndex, 'O');
                this.playSound('aiMove');
                this.checkGameEnd();
                return;
            case 'medium':
                baseOptimal = 0.7;
                break;
            case 'hard':
                baseOptimal = 0.98;
                break;
            case 'adaptive':
                baseOptimal = 0.7; // Base for adaptive
                break;
            case 'custom':
                baseOptimal = parseInt(document.getElementById('optimalSlider').value) / 100;
                break;
            case 'impossible':
                moveIndex = this.getBestMove();
                this.makeMove(moveIndex, 'O');
                this.playSound('aiMove');
                this.checkGameEnd();
                return;
            default:
                baseOptimal = 0.5;
        }

        // Adaptive adjustment
        let adaptiveOptimal = baseOptimal;
        if (this.difficulty === 'adaptive' || this.adaptiveMode) {
            adaptiveOptimal = Math.max(0, Math.min(1, baseOptimal + this.performanceScore * this.adaptiveSensitivity));
        }

        const moveIndex = Math.random() < adaptiveOptimal ? this.getBestMove() : this.getRandomMove();

        this.makeMove(moveIndex, 'O');
        this.playSound('aiMove');
        this.checkGameEnd();
    }
    
    // 🎯 Make a move
    makeMove(index, player) {
        if (this.board[index] !== '' || !this.gameActive) return false;
        
        this.board[index] = player;
        this.moveCount++;
        const cell = this.cells[index];
        
        // Add visual effects
        cell.textContent = player;
        cell.classList.add(player.toLowerCase());
        cell.classList.add('occupied');
        
        // Remove hover effects from occupied cells
        cell.style.cursor = 'not-allowed';
        
        // Check for win
        const winPattern = this.checkWin();
        if (winPattern) {
            this.handleWin(winPattern, player);
        } else if (this.isBoardFull()) {
            this.handleTie();
        } else {
            this.currentPlayer = player === 'X' ? 'O' : 'X';
            this.updateDisplay();
        }
        
        return true;
    }
    
    // 🎯 Get random move (Easy difficulty)
    getRandomMove() {
        const availableMoves = this.board.map((cell, index) => cell === '' ? index : null)
                                          .filter(index => index !== null);
        return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }

    // 🧠 Get smarter easy move (occasionally blocks wins)
    getSmartEasyMove() {
        // Check if player is about to win and block 40% of the time
        for (let pattern of this.winPatterns) {
            const [a, b, c] = pattern;
            const playerCells = [this.board[a], this.board[b], this.board[c]].filter(cell => cell === 'X').length;
            const emptyCells = [a, b, c].filter(index => this.board[index] === '');

            if (playerCells === 2 && emptyCells.length === 1 && Math.random() < 0.4) {
                return emptyCells[0];
            }
        }

        // Otherwise, random move
        return this.getRandomMove();
    }
    
    // 🧠 Get best move using Minimax algorithm (Hard difficulty)
    getBestMove() {
        let bestScore = -Infinity;
        let bestMove = null;

        for (let i = 0; i < this.boardSize * this.boardSize; i++) {
            if (this.board[i] === '') {
                this.board[i] = this.aiPlayer;
                const score = this.minimax(this.board, 0, false, -Infinity, Infinity);
                this.board[i] = '';

                if (score > bestScore) {
                    bestScore = score;
                    bestMove = i;
                }
            }
        }

        return bestMove;
    }
    
    // 🧠 Minimax algorithm with alpha-beta pruning and depth limit
    minimax(board, depth, isMaximizing, alpha, beta) {
        const winner = this.checkWinner(board);

        if (winner === this.aiPlayer) return 10 - depth;
        if (winner === 'X') return depth - 10;
        if (this.isBoardFull(board)) return 0;

        // Depth limit for larger boards
        if (depth >= this.maxDepth) {
            return this.evaluateBoard(board);
        }

        if (isMaximizing) {
            let maxScore = -Infinity;
            for (let i = 0; i < this.boardSize * this.boardSize; i++) {
                if (board[i] === '') {
                    board[i] = this.aiPlayer;
                    const score = this.minimax(board, depth + 1, false, alpha, beta);
                    board[i] = '';
                    maxScore = Math.max(score, maxScore);
                    alpha = Math.max(alpha, score);
                    if (beta <= alpha) break;
                }
            }
            return maxScore;
        } else {
            let minScore = Infinity;
            for (let i = 0; i < this.boardSize * this.boardSize; i++) {
                if (board[i] === '') {
                    board[i] = 'X';
                    const score = this.minimax(board, depth + 1, true, alpha, beta);
                    board[i] = '';
                    minScore = Math.min(score, minScore);
                    beta = Math.min(beta, score);
                    if (beta <= alpha) break;
                }
            }
            return minScore;
        }
    }

    // 🧠 Evaluate board for heuristic scoring
    evaluateBoard(board) {
        let score = 0;

        // Check potential winning lines
        for (let pattern of this.winPatterns) {
            let aiCount = 0;
            let humanCount = 0;
            let emptyCount = 0;

            for (let index of pattern) {
                if (board[index] === this.aiPlayer) aiCount++;
                else if (board[index] === 'X') humanCount++;
                else emptyCount++;
            }

            if (aiCount > 0 && humanCount === 0) {
                score += Math.pow(10, aiCount);
            } else if (humanCount > 0 && aiCount === 0) {
                score -= Math.pow(10, humanCount);
            }
        }

        return score;
    }
    
    // 🏆 Check win
    checkWin(board = this.board) {
        for (let pattern of this.winPatterns) {
            const [a, b, c] = pattern;
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                return pattern;
            }
        }
        return null;
    }
    
    // 🏆 Check winner for minimax
    checkWinner(board = this.board) {
        for (let pattern of this.winPatterns) {
            const [a, b, c] = pattern;
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                return board[a];
            }
        }
        return null;
    }
    
    // 📋 Check if board is full
    isBoardFull(board = this.board) {
        return board.every(cell => cell !== '');
    }
    
    // 🎊 Handle win
    handleWin(winningPattern, player) {
        this.gameActive = false;
        this.winningLine = winningPattern;

        // Highlight winning cells
        winningPattern.forEach(index => {
            this.cells[index].classList.add('winning');
        });

        // Update scores and set background state
        if (player === 'X') {
            this.scores.wins++;
            this.resultTitle.textContent = '🎉 You Won!';
            this.resultMessage.textContent = 'Congratulations! You defeated the AI! 🚀';
            document.body.classList.add('game-won');
            this.createConfetti();
            this.playSound('win');
            // Adaptive: Player won, increase difficulty
            this.performanceScore += 1;
        } else {
            this.scores.losses++;
            this.resultTitle.textContent = '💀 AI Won!';
            this.resultMessage.textContent = 'The AI outsmarted you this time. Try again! 🤖';
            document.body.classList.add('game-lost');
            this.playSound('lose');
            // Adaptive: Player lost, decrease difficulty
            this.performanceScore -= 1;
        }

        // Apply any pending difficulty change
        if (this.pendingDifficulty) {
            this.applyDifficultyChange(this.pendingDifficulty);
            this.showNotification('🎯 New difficulty applied! Good luck next game! ✨', 'success');
        }

        this.saveScores();
        this.updateDisplay();
        this.showModal();
    }
    
    // 🤝 Handle tie
    handleTie() {
        this.gameActive = false;
        this.scores.ties++;
        this.resultTitle.textContent = '🤝 It\'s a Tie!';
        this.resultMessage.textContent = 'Great game! You matched the AI\'s skills! ✨';
        document.body.classList.add('game-tie');
        this.saveScores();
        this.updateDisplay();
        this.playSound('tie');
        // Adaptive: Tie, slight adjustment
        this.performanceScore += 0.5;

        // Apply any pending difficulty change
        if (this.pendingDifficulty) {
            this.applyDifficultyChange(this.pendingDifficulty);
            this.showNotification('🎯 New difficulty applied! Good luck next game! ✨', 'success');
        }

        // Add tie shake animation
        document.querySelector('.game-board').classList.add('tie');
        setTimeout(() => {
            document.querySelector('.game-board').classList.remove('tie');
        }, 500);

        this.showModal();
    }
    
    // 🎯 Check if game has ended
    checkGameEnd() {
        const winner = this.checkWinner();
        if (winner) {
            this.handleWin(this.checkWin(), winner);
            return true;
        }
        if (this.isBoardFull()) {
            this.handleTie();
            return true;
        }
        return false;
    }
    
    // 🎨 Update display
    updateDisplay() {
        this.turnIndicator.textContent = this.gameActive ?
            `Your turn! (X) 🔵` :
            `Game Over!`;

        this.winsDisplay.textContent = this.scores.wins;
        this.lossesDisplay.textContent = this.scores.losses;
        this.tiesDisplay.textContent = this.scores.ties;

        // Update difficulty display
        const difficultyEmojis = {
            'easy': '🐥 Easy',
            'medium': '🧠 Medium',
            'hard': '💀 Hard',
            'adaptive': '📈 Adaptive',
            'custom': '⚙️ Custom',
            'impossible': '👹 Impossible'
        };
        let difficultyDisplay = difficultyEmojis[this.difficulty];
        if (this.difficulty === 'custom') {
            const optimalPercent = document.getElementById('optimalSlider').value;
            difficultyDisplay += ` (${optimalPercent}%)`;
        } else if (this.difficulty === 'adaptive') {
            const currentOptimal = Math.round((0.7 + this.performanceScore * this.adaptiveSensitivity) * 100);
            difficultyDisplay += ` (${Math.max(0, Math.min(100, currentOptimal))}%)`;
        }
        this.turnIndicator.textContent += ` | AI: ${difficultyDisplay}`;

        // Update adaptive stats
        if (this.difficulty === 'adaptive') {
            const currentOptimal = Math.round((0.7 + this.performanceScore * this.adaptiveSensitivity) * 100);
            document.getElementById('performanceScore').textContent = this.performanceScore.toFixed(1);
            document.getElementById('currentOptimal').textContent = Math.max(0, Math.min(100, currentOptimal));

            // Update sensitivity slider and display
            const sensitivitySlider = document.getElementById('sensitivitySlider');
            const sensitivityValue = document.getElementById('sensitivityValue');
            if (sensitivitySlider && sensitivityValue) {
                sensitivitySlider.value = Math.round(this.adaptiveSensitivity * 100);
                sensitivityValue.textContent = Math.round(this.adaptiveSensitivity * 100);
            }
        }

        // Show/hide AI First button
        const aiFirstBtn = document.getElementById('aiFirstBtn');
        if (aiFirstBtn) {
            aiFirstBtn.style.display = (this.moveCount === 0 && this.gameActive) ? 'inline-block' : 'none';
        }

        this.updateTimerDisplay();
    }
    
    // 🎮 Reset game
    resetGame() {
        this.board = Array(this.boardSize * this.boardSize).fill('');
        this.currentPlayer = 'X';
        this.gameActive = true;
        this.winningLine = [];
        this.moveCount = 0;
        this.maxMovesThisGame = this.boardSize * this.boardSize;
        this.gameStartTime = Date.now();

        // Reset timer (don't start yet - start on first move)
        this.timeLeft = this.timeLimit;
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
        // Timer will start on first move in handleCellClick

        // Decay adaptive performance score
        this.performanceScore *= 0.9;

        // Re-enable difficulty changes for new game
        this.canChangeDifficulty = true;
        this.difficultySelect.classList.remove('disabled', 'pending');
        this.difficultySelect.removeAttribute('data-tooltip');

        // Reset background state
        document.body.classList.remove('game-won', 'game-lost', 'game-tie');

        // Reset UI
        this.cells.forEach((cell, index) => {
            cell.textContent = '';
            cell.className = 'cell';
            cell.style.cursor = 'pointer';
        });

        this.closeModal();
        this.updateDisplay();
        this.playSound('reset');
    }
    
    // 🔄 Reset scores
    resetScores() {
        this.scores = { wins: 0, losses: 0, ties: 0 };
        this.saveScores();
        this.updateDisplay();
    }
    
    // 💾 Save scores to localStorage
    saveScores() {
        localStorage.setItem('ticTacToeScores', JSON.stringify(this.scores));
        localStorage.setItem('ticTacToeDifficulty', this.difficulty);
        localStorage.setItem('ticTacToeAdaptiveSensitivity', this.adaptiveSensitivity);
    }
    
    // 📂 Load scores from localStorage
    loadScores() {
        const savedScores = localStorage.getItem('ticTacToeScores');
        const savedDifficulty = localStorage.getItem('ticTacToeDifficulty');
        const savedSensitivity = localStorage.getItem('ticTacToeAdaptiveSensitivity');

        if (savedScores) {
            this.scores = JSON.parse(savedScores);
        }

        if (savedDifficulty) {
            this.difficulty = savedDifficulty;
            this.difficultySelect.value = savedDifficulty;
        }

        if (savedSensitivity) {
            this.adaptiveSensitivity = parseFloat(savedSensitivity);
        }
    }

    // 🎊 Create confetti effect
    createConfetti() {
        const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#6c5ce7'];
        const confettiCount = 50;
        
        for (let i = 0; i < confettiCount; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti-piece';
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.animationDelay = Math.random() * 2 + 's';
            confetti.style.transform = `rotate(${Math.random() * 360}deg)`;
            
            this.confettiContainer.appendChild(confetti);
            
            // Remove confetti after animation
            setTimeout(() => {
                confetti.remove();
            }, 4000);
        }
    }
    
    // 🎊 Show modal
    showModal() {
        this.modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
    
    // ❌ Close modal
    closeModal() {
        this.modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    // ℹ️ Show difficulty info modal
    showDifficultyModal() {
        this.difficultyModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }

    // ❌ Close difficulty info modal
    closeDifficultyModal() {
        this.difficultyModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    // 🎮 Change game mode
    changeGameMode(mode) {
        this.gameMode = mode;
        switch(mode) {
            case 'classic':
                this.boardSize = 3;
                this.winLength = 3;
                this.timeLimit = null;
                break;
            case '4x4':
                this.boardSize = 4;
                this.winLength = 4;
                this.timeLimit = null;
                break;
            case '5x5':
                this.boardSize = 5;
                this.winLength = 5;
                this.timeLimit = null;
                break;
            case 'time-attack':
                this.boardSize = 3;
                this.winLength = 3;
                this.timeLimit = 30;
                break;
            case 'blitz':
                this.boardSize = 3;
                this.winLength = 3;
                this.timeLimit = 10;
                break;
        }
        this.generateWinPatterns();
        this.regenerateBoard();
        this.resetGame();
    }

    // 🎯 Set max depth for minimax based on board size
    setMaxDepth() {
        if (this.boardSize === 3) {
            this.maxDepth = 9;
        } else if (this.boardSize === 4) {
            this.maxDepth = 4; // Balanced depth for better AI on larger boards
        } else if (this.boardSize === 5) {
            this.maxDepth = 4; // Balanced depth for better AI on larger boards
        } else {
            this.maxDepth = 4;
        }
    }

    // 🎯 Generate win patterns for current board size
    generateWinPatterns() {
        this.winPatterns = [];

        const size = this.boardSize;
        const length = this.winLength;

        // Rows
        for (let row = 0; row < size; row++) {
            for (let col = 0; col <= size - length; col++) {
                const pattern = [];
                for (let i = 0; i < length; i++) {
                    pattern.push(row * size + col + i);
                }
                this.winPatterns.push(pattern);
            }
        }

        // Columns
        for (let col = 0; col < size; col++) {
            for (let row = 0; row <= size - length; row++) {
                const pattern = [];
                for (let i = 0; i < length; i++) {
                    pattern.push((row + i) * size + col);
                }
                this.winPatterns.push(pattern);
            }
        }

        // Diagonals (top-left to bottom-right)
        for (let row = 0; row <= size - length; row++) {
            for (let col = 0; col <= size - length; col++) {
                const pattern = [];
                for (let i = 0; i < length; i++) {
                    pattern.push((row + i) * size + col + i);
                }
                this.winPatterns.push(pattern);
            }
        }

        // Diagonals (top-right to bottom-left)
        for (let row = 0; row <= size - length; row++) {
            for (let col = length - 1; col < size; col++) {
                const pattern = [];
                for (let i = 0; i < length; i++) {
                    pattern.push((row + i) * size + col - i);
                }
                this.winPatterns.push(pattern);
            }
        }
    }

    // 🎮 Regenerate the game board for current size
    regenerateBoard() {
        // Clear existing cells
        this.gameBoard.innerHTML = '';

        // Calculate cell size based on board size
        const cellSize = Math.max(60, Math.min(100, 400 / this.boardSize));
        const boardSizePx = this.boardSize * cellSize + (this.boardSize - 1) * 8 + 48; // padding

        // Set CSS variables
        this.gameBoard.style.setProperty('--board-size', this.boardSize);
        this.gameBoard.style.setProperty('--board-width', boardSizePx + 'px');
        this.gameBoard.style.setProperty('--board-height', boardSizePx + 'px');

        this.cells = [];

        // Create new cells
        for (let i = 0; i < this.boardSize * this.boardSize; i++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.style.width = cellSize + 'px';
            cell.style.height = cellSize + 'px';
            cell.dataset.index = i;
            this.gameBoard.appendChild(cell);
            this.cells.push(cell);
        }

        // Re-setup event listeners for cells
        this.cells.forEach((cell, index) => {
            cell.addEventListener('click', () => this.handleCellClick(index));
        });

        this.addClickEffects();
    }

    // ⏰ Start timer for time-based modes
    startTimer() {
        this.timer = setInterval(() => {
            this.timeLeft--;
            this.updateTimerDisplay();
        }, 1000);
    }

    // Update timer display
    updateTimerDisplay() {
        if (this.timeLimit) {
            this.timerDisplay.style.display = 'block';
            this.timerDisplay.textContent = `Time: ${this.timeLeft}s`;
            if (this.timeLeft <= 5) {
                this.timerDisplay.style.color = '#ff4444';
                this.timerDisplay.style.animation = 'pulse 0.5s infinite';
            } else {
                this.timerDisplay.style.color = '#ff6b6b';
                this.timerDisplay.style.animation = 'none';
            }

            // Check if time is up
            if (this.timeLeft <= 0 && this.gameActive) {
                this.endGameByTimeout();
            }
        } else {
            this.timerDisplay.style.display = 'none';
        }
    }

    // ⏰ End game when time runs out
    endGameByTimeout() {
        if (!this.gameActive) return;

        // Stop the timer
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }

        // End the game
        this.gameActive = false;
        this.scores.losses++;
        this.resultTitle.textContent = '⏰ Time\'s Up!';
        this.resultMessage.textContent = 'You ran out of time! The AI wins this round. ⏳';
        document.body.classList.add('game-lost');
        this.saveScores();
        this.updateDisplay();
        this.showModal();
        this.playSound('lose');
    }
    
    // 🎵 IMMEDIATE sound effects - NO DELAY!
    playSound(type) {
        try {
            // Use shared audio context to avoid delay
            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
                // Resume context if suspended
                if (this.audioContext.state === 'suspended') {
                    this.audioContext.resume();
                }
            }
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            let frequency, duration, volume;
            
            switch (type) {
                case 'click':
                    frequency = 800;
                    duration = 0.08;
                    volume = 0.15;
                    break;
                case 'aiMove':
                    frequency = 600;
                    duration = 0.12;
                    volume = 0.12;
                    break;
                case 'win':
                    frequency = 1000;
                    duration = 0.25;
                    volume = 0.18;
                    break;
                case 'lose':
                    frequency = 300;
                    duration = 0.25;
                    volume = 0.15;
                    break;
                case 'tie':
                    frequency = 500;
                    duration = 0.18;
                    volume = 0.13;
                    break;
                case 'reset':
                    frequency = 400;
                    duration = 0.15;
                    volume = 0.14;
                    break;
                case 'gameStart':
                    frequency = 700;
                    duration = 0.18;
                    volume = 0.16;
                    break;
                default:
                    return;
            }
            
            const now = this.audioContext.currentTime;
            oscillator.frequency.setValueAtTime(frequency, now);
            oscillator.type = 'sine';
            
            // Faster attack and decay for immediate response
            gainNode.gain.setValueAtTime(0, now);
            gainNode.gain.linearRampToValueAtTime(volume, now + 0.005);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);
            
            oscillator.start(now);
            oscillator.stop(now + duration);
            
        } catch (error) {
            // Silently fail if Web Audio API is not supported
        }
    }
    
    // 🤖 AI First Move
    aiFirstMove() {
        if (this.moveCount !== 0 || !this.gameActive) return;

        // Start timer if timed mode
        if (this.timeLimit && !this.timer) {
            this.startTimer();
        }

        // Make AI move
        this.aiMove();
        this.playSound('aiMove');

        // Update display to hide the button
        this.updateDisplay();
    }

    // ✨ Add click effects
    addClickEffects() {
        this.cells.forEach(cell => {
            cell.addEventListener('mousedown', () => {
                cell.style.transform = 'scale(0.95)';
            });

            cell.addEventListener('mouseup', () => {
                cell.style.transform = '';
            });

            cell.addEventListener('mouseleave', () => {
                cell.style.transform = '';
            });
        });
    }
}

// 🎮 Initialize the game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TicTacToeGame();
});

// 🎯 Prevent context menu on game board
document.addEventListener('contextmenu', (e) => {
    if (e.target.classList.contains('cell')) {
        e.preventDefault();
    }
});

// 📱 Prevent zoom on double tap for mobile
let lastTouchEnd = 0;
document.addEventListener('touchend', (event) => {
    const now = (new Date()).getTime();
    if (now - lastTouchEnd <= 300) {
        event.preventDefault();
    }
    lastTouchEnd = now;
}, false);

// 🎮 Add some fun console messages
console.log(`
🎮 Welcome to Epic Tic Tac Toe - Enhanced Edition! ✨
🤖 Challenge the AI with different difficulty levels
🎨 Enjoy the interactive background effects!
💥 Click anywhere for burst effects!
🏆 Use keyboard shortcuts: 1-9 for moves, R to restart
🎵 Enjoy the sound effects and animations!
🚀 Good luck and have fun!
`);

// 🎨 Console easter egg for developers
console.log(`
%c🎨 Developer Console 🌟
%cTry moving your mouse around! The background reacts to your cursor! 🖱️✨
%cClick anywhere for burst effects! 💥
%cDifficulty changes are now protected during gameplay! 🚫🎯
`, 
'color: #00d9ff; font-size: 20px; font-weight: bold;',
'color: #ff006e; font-size: 14px;',
'color: #ffd700; font-size: 14px;',
'color: #ffa500; font-size: 14px; font-weight: bold;'
);