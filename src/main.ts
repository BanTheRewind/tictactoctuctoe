import './style.css';
import gsap from 'gsap';

// Types
type Symbol = 'X' | 'O' | '♥' | '★';
type Cell = Symbol | null;
type Board = Cell[];

interface Player {
  id: number;
  symbol: Symbol;
  isHuman: boolean;
  name: string;
  color: string;
}

interface GameState {
  board: Board;
  players: Player[];
  currentPlayerIndex: number;
  gameOver: boolean;
  winner: Player | null;
  difficulty: 'normal' | 'hard';
}

// Constants
const SYMBOLS: Symbol[] = ['X', 'O', '♥', '★'];
const COLORS = ['symbol-x', 'symbol-o', 'symbol-heart', 'symbol-star'];
const PLAYER_NAMES = ['Player 1', 'Player 2', 'Player 3', 'Player 4'];

// Game state
let gameState: GameState = {
  board: Array(25).fill(null),
  players: [],
  currentPlayerIndex: 0,
  gameOver: false,
  winner: null,
  difficulty: 'hard',
};

// Audio Context for sound effects
let audioContext: AudioContext | null = null;

function initAudioContext() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
}

// Sound effects using Web Audio API
function playSound(type: 'click' | 'win' | 'victory' | 'draw') {
  initAudioContext();
  if (!audioContext) return;

  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  const now = audioContext.currentTime;
  
  switch (type) {
    case 'click':
      oscillator.frequency.setValueAtTime(800, now);
      oscillator.frequency.exponentialRampToValueAtTime(400, now + 0.1);
      gainNode.gain.setValueAtTime(0.3, now);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
      oscillator.start(now);
      oscillator.stop(now + 0.1);
      break;
    case 'win':
      oscillator.frequency.setValueAtTime(400, now);
      oscillator.frequency.exponentialRampToValueAtTime(800, now + 0.2);
      gainNode.gain.setValueAtTime(0.3, now);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
      oscillator.start(now);
      oscillator.stop(now + 0.3);
      break;
    case 'victory':
      const f0 = [200, 250, 300, 350];
      f0.forEach((freq, i) => {
        const osc = audioContext!.createOscillator();
        const gain = audioContext!.createGain();
        osc.connect(gain);
        gain.connect(audioContext!.destination);
        osc.frequency.setValueAtTime(freq, now);
        osc.type = 'sawtooth';
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);
        osc.start(now + i * 0.05);
        osc.stop(now + 0.8);
      });
      break;
    case 'draw':
      const f1 = [350, 300, 250, 200];
      f1.forEach((freq, i) => {
        const osc = audioContext!.createOscillator();
        const gain = audioContext!.createGain();
        osc.connect(gain);
        gain.connect(audioContext!.destination);
        osc.frequency.setValueAtTime(freq, now);
        osc.type = 'sawtooth';
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);
        osc.start(now + i * 0.05);
        osc.stop(now + 0.8);
      });
      break;
  }
}

// Initialize game
function initGame(numHumans: number, difficulty: 'normal' | 'hard' = 'hard') {
  initAudioContext();
  
  // Create players
  gameState.players = SYMBOLS.map((symbol, i) => ({
    id: i + 1,
    symbol,
    isHuman: i < numHumans,
    name: PLAYER_NAMES[i],
    color: COLORS[i],
  }));
  
  // Set difficulty
  gameState.difficulty = difficulty;
  
  // Randomly select starting player
  gameState.currentPlayerIndex = Math.floor(Math.random() * 4);
  
  // Reset board
  gameState.board = Array(25).fill(null);
  gameState.gameOver = false;
  gameState.winner = null;
  
  // Show game screen
  const playerSelect = document.getElementById('playerSelect')!;
  const difficultySelect = document.getElementById('difficultySelect')!;
  const gameScreen = document.getElementById('gameScreen')!;
  
  const fromScreen = difficultySelect.style.display === 'flex' ? difficultySelect : playerSelect;
  
  gsap.to(fromScreen, {
    opacity: 0,
    scale: 0.8,
    duration: 0.3,
    onComplete: () => {
      fromScreen.style.display = 'none';
      gameScreen.style.display = 'flex';
      gsap.from(gameScreen, { opacity: 0, scale: 0.8, duration: 0.3 });
    },
  });
  
  renderBoard();
  updateCurrentPlayer();
  
  // Start AI turn if first player is AI
  if (!gameState.players[gameState.currentPlayerIndex].isHuman) {
    setTimeout(() => aiTurn(), 1000);
  }
}

// Render the game board
function renderBoard() {
  const board = document.getElementById('board')!;
  board.innerHTML = '';
  
  for (let i = 0; i < 25; i++) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.dataset.index = i.toString();
    
    const symbol = gameState.board[i];
    if (symbol) {
      cell.textContent = symbol;
      const player = gameState.players.find(p => p.symbol === symbol);
      if (player) {
        cell.classList.add(player.color, 'occupied');
      }
      gsap.from(cell, { scale: 0, rotation: 360, duration: 0.3 });
    }
    
    cell.addEventListener('click', () => handleCellClick(i));
    board.appendChild(cell);
  }
}

// Update current player display
function updateCurrentPlayer() {
  const currentPlayer = gameState.players[gameState.currentPlayerIndex];
  const display = document.getElementById('currentPlayer')!;
  display.innerHTML = `<span class="${currentPlayer.color}">${currentPlayer.name}: ${currentPlayer.symbol}</span>`;
  
  gsap.from(display, { scale: 1.2, duration: 0.2 });
}

// Handle cell click
function handleCellClick(index: number) {
  if (gameState.gameOver) return;
  if (gameState.board[index] !== null) return;
  
  const currentPlayer = gameState.players[gameState.currentPlayerIndex];
  if (!currentPlayer.isHuman) return;
  
  makeMove(index);
}

// Make a move
function makeMove(index: number) {
  const currentPlayer = gameState.players[gameState.currentPlayerIndex];
  gameState.board[index] = currentPlayer.symbol;
  
  playSound('click');
  
  // Re-render board with animation
  const cell = document.querySelector(`[data-index="${index}"]`) as HTMLElement;
  if (cell) {
    cell.textContent = currentPlayer.symbol;
    cell.classList.add(currentPlayer.color, 'occupied');
    gsap.from(cell, { scale: 0, rotation: 360, duration: 0.3 });
  }
  
  // Check for winner
  if (checkWinner()) {
    gameState.winner = currentPlayer;
    gameState.gameOver = true;
    setTimeout(() => showVictory(), 650);
    return;
  }
  
  // Check for draw
  if (gameState.board.every(cell => cell !== null)) {
    gameState.gameOver = true;
    setTimeout(() => showDraw(), 500);
    return;
  }
  
  // Next player
  gameState.currentPlayerIndex = (gameState.currentPlayerIndex + 1) % 4;
  updateCurrentPlayer();
  
  // AI turn
  if (!gameState.players[gameState.currentPlayerIndex].isHuman) {
    setTimeout(() => aiTurn(), 1000);
  }
}

// AI logic
function aiTurn() {
  if (gameState.gameOver) return;
  
  const emptyCells = gameState.board
    .map((cell, index) => (cell === null ? index : -1))
    .filter(index => index !== -1);
  
  if (emptyCells.length === 0) return;
  
  // Aggressive AI: Block opponents first, then try to win, or random
  let move = findBlockingMove();
  if (move === -1) move = findWinningMove();
  if (move === -1) move = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  
  makeMove(move);
}

// Find winning move for current player
function findWinningMove(): number {
  const currentPlayer = gameState.players[gameState.currentPlayerIndex];
  const emptyCells = gameState.board
    .map((cell, index) => (cell === null ? index : -1))
    .filter(index => index !== -1);
  
  for (const cell of emptyCells) {
    gameState.board[cell] = currentPlayer.symbol;
    if (checkWinner()) {
      gameState.board[cell] = null;
      return cell;
    }
    gameState.board[cell] = null;
  }
  
  return -1;
}

// Find blocking move
function findBlockingMove(): number {
  const currentPlayerId = gameState.players[gameState.currentPlayerIndex].id;
  const emptyCells = gameState.board
    .map((cell, index) => (cell === null ? index : -1))
    .filter(index => index !== -1);
  
  // First priority: Block immediate wins (opponent has 2 in a row, needs 1 more)
  for (const opponent of gameState.players) {
    if (opponent.id === currentPlayerId) continue;
    
    for (const cell of emptyCells) {
      gameState.board[cell] = opponent.symbol;
      if (checkWinner()) {
        gameState.board[cell] = null;
        return cell;
      }
      gameState.board[cell] = null;
    }
  }
  
  // Second priority: Block consecutive pairs before they become threats
  const lines = [
    // Horizontal lines (rows)
    [0, 1, 2, 3, 4],
    [5, 6, 7, 8, 9],
    [10, 11, 12, 13, 14],
    [15, 16, 17, 18, 19],
    [20, 21, 22, 23, 24],
    // Vertical lines (columns)
    [0, 5, 10, 15, 20],
    [1, 6, 11, 16, 21],
    [2, 7, 12, 17, 22],
    [3, 8, 13, 18, 23],
    [4, 9, 14, 19, 24],
    // Diagonal lines (top-left to bottom-right)
    [0, 6, 12, 18, 24],
    [1, 7, 13, 19],
    [5, 11, 17, 23],
    [2, 8, 14],
    [10, 16, 22],
    // Diagonal lines (top-right to bottom-left)
    [4, 8, 12, 16, 20],
    [3, 7, 11, 15],
    [9, 13, 17, 21],
    [2, 6, 10],
    [14, 18, 22],
  ];
  
  for (const opponent of gameState.players) {
    if (opponent.id === currentPlayerId) continue;
    
    // Check each line for consecutive pairs
    for (const line of lines) {
      for (let i = 0; i < line.length - 1; i++) {
        const cell1 = line[i];
        const cell2 = line[i + 1];
        
        // Found a consecutive pair of opponent symbols
        if (gameState.board[cell1] === opponent.symbol && 
            gameState.board[cell2] === opponent.symbol) {
          
          // Check cell before the pair
          if (i > 0) {
            const beforeCell = line[i - 1];
            if (gameState.board[beforeCell] === null) {
              return beforeCell;
            }
          }
          
          // Check cell after the pair
          if (i + 2 < line.length) {
            const afterCell = line[i + 2];
            if (gameState.board[afterCell] === null) {
              return afterCell;
            }
          }
        }
      }
    }
  }
  
  // Third priority: Block symbols separated by one empty cell (X_X pattern)
  // Only on hard difficulty
  if (gameState.difficulty === 'hard') {
    for (const opponent of gameState.players) {
      if (opponent.id === currentPlayerId) continue;
      
      for (const line of lines) {
        for (let i = 0; i < line.length - 2; i++) {
          const cell1 = line[i];
          const cell2 = line[i + 1];
          const cell3 = line[i + 2];
          
          // Found pattern: opponent _ opponent
          if (gameState.board[cell1] === opponent.symbol && 
              gameState.board[cell2] === null &&
              gameState.board[cell3] === opponent.symbol) {
            return cell2;
          }
        }
      }
    }
  }
  
  return -1;
}

// Check for winner
function checkWinner(): boolean {
  const lines = [
    // Rows
    [0, 1, 2], [1, 2, 3], [2, 3, 4],
    [5, 6, 7], [6, 7, 8], [7, 8, 9],
    [10, 11, 12], [11, 12, 13], [12, 13, 14],
    [15, 16, 17], [16, 17, 18], [17, 18, 19],
    [20, 21, 22], [21, 22, 23], [22, 23, 24],
    // Columns
    [0, 5, 10], [5, 10, 15], [10, 15, 20],
    [1, 6, 11], [6, 11, 16], [11, 16, 21],
    [2, 7, 12], [7, 12, 17], [12, 17, 22],
    [3, 8, 13], [8, 13, 18], [13, 18, 23],
    [4, 9, 14], [9, 14, 19], [14, 19, 24],
    // Diagonals
    [0, 6, 12], [1, 7, 13], [2, 8, 14],
    [5, 11, 17], [6, 12, 18], [7, 13, 19],
    [10, 16, 22], [11, 17, 23], [12, 18, 24],
    [2, 6, 10], [3, 7, 11], [4, 8, 12],
    [7, 11, 15], [8, 12, 16], [9, 13, 17],
    [12, 16, 20], [13, 17, 21], [14, 18, 22],
  ];
  
  const currentSymbol = gameState.players[gameState.currentPlayerIndex].symbol;
  
  for (const line of lines) {
    if (line.every(index => gameState.board[index] === currentSymbol)) {
      return true;
    }
  }
  
  return false;
}

// Show draw
function showDraw() {
  const victoryScreen = document.getElementById('victoryScreen')!;
  const victoryText = document.getElementById('victoryText')!;
  
  victoryScreen.classList.remove('hidden');
  
  gsap.from(victoryScreen, { opacity: 0, duration: 0.5 });
  gsap.from(victoryText, { scale: 0, rotation: 360, duration: 0.5, delay: 0.2 });
  
  playSound('draw');
  startFireworks();
}

// Show victory screen
function showVictory() {
  playSound('win');
  
  // Explode losing symbols
  const cells = document.querySelectorAll('.cell');
  cells.forEach((cell, index) => {
    const symbol = gameState.board[index];
    if (symbol && symbol !== gameState.winner!.symbol) {
      cell.classList.add('explode');
    }
  });
  
  // Fill board with winning symbol after explosions
  setTimeout(() => {
    gameState.board = gameState.board.map(() => gameState.winner!.symbol);
    renderBoard();
    
    // Animate all cells
    cells.forEach((cell, i) => {
      gsap.from(cell, { scale: 0, rotation: 360, duration: 0.3, delay: i * 0.02 });
    });
  }, 500);
  
  // Show victory screen
  setTimeout(() => {
    const victoryScreen = document.getElementById('victoryScreen')!;
    const winnerText = document.getElementById('winnerText')!;
    
    winnerText.textContent = `PLAYER ${gameState.winner!.id} WINS!`;
    victoryScreen.classList.remove('hidden');
    
    gsap.from(victoryScreen, { opacity: 0, duration: 0.5 });
    gsap.from('#winnerText', { scale: 0, rotation: 360, duration: 0.4, delay: 0.1 });
    gsap.from('#victoryText', { scale: 0, rotation: 360, duration: 0.5, delay: 0.2 });
    
    playSound('victory');
    startFireworks();
  }, 1000);
}

// Fireworks animation
function startFireworks() {
  const canvas = document.getElementById('fireworks') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d')!;
  
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  
  const particles: any[] = [];
  
  function createFirework() {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height * 0.5;
    const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    
    for (let i = 0; i < 30; i++) {
      particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        life: 1,
        color,
      });
    }
  }
  
  function animate() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    particles.forEach((p, i) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.2;
      p.life -= 0.02;
      
      if (p.life <= 0) {
        particles.splice(i, 1);
        return;
      }
      
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.life;
      ctx.fillRect(p.x, p.y, 3, 3);
      ctx.globalAlpha = 1;
    });
    
    if (Math.random() < 0.1) createFirework();
    
    requestAnimationFrame(animate);
  }
  
  animate();
}

// Reset game
function resetGame() {
  window.location.reload();
}
document.addEventListener('DOMContentLoaded', () => {
  let selectedNumPlayers = 4;
  
  // Player selection
  const playerBtns = document.querySelectorAll('#playerSelect .player-btn');
  playerBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const target = e.target as HTMLButtonElement;
      const numPlayers = parseInt(target.dataset.players || '4');
      selectedNumPlayers = numPlayers;
      playSound('click');
      
      // If 4 players, skip difficulty selection
      if (numPlayers === 4) {
        initGame(numPlayers, 'hard');
      } else {
        // Show difficulty selection screen
        const playerSelect = document.getElementById('playerSelect')!;
        const difficultySelect = document.getElementById('difficultySelect')!;
        
        gsap.to(playerSelect, {
          opacity: 0,
          scale: 0.8,
          duration: 0.3,
          onComplete: () => {
            playerSelect.style.display = 'none';
            difficultySelect.style.display = 'flex';
            gsap.from(difficultySelect, { opacity: 0, scale: 0.8, duration: 0.3 });
          },
        });
      }
    });
  });
  
  // Difficulty selection
  const difficultyBtns = document.querySelectorAll('#difficultySelect .player-btn');
  difficultyBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const target = e.target as HTMLButtonElement;
      const difficulty = target.dataset.difficulty as 'normal' | 'hard';
      playSound('click');
      initGame(selectedNumPlayers, difficulty);
    });
  });
  
  // New game button
  document.getElementById('newGameBtn')?.addEventListener('click', () => {
    playSound('click');
    resetGame();
  });
});
