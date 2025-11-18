# Tic Tac Toc Tuc Toe

A four-player twist on the classic tic-tac-toe game! Battle it out on a 5x5 grid with snappy animations, synthesized sound effects, and a retro aesthetic.

Try it at [https://tictactoctuctoe.com](https://tictactoctuctoe.com)

## Features

- **Four Players**: X, O, ♥, and ★
- **Mix of Human and AI**: Choose 1-4 human players; the rest are computer-controlled
- **Smart AI**: Computer players try to win and block opponents
- **5x5 Grid**: Get three in a row (horizontally, vertically, or diagonally) to win
- **Retro Design**: Simple white-on-black aesthetic with thin lines
- **Snappy Animations**: GSAP-powered transitions and effects
- **Synthesized Sounds**: Web Audio API for dynamic sound effects
- **Epic Victory**: Losing symbols explode, fireworks, audio, and "SUCK IT, LOSERS!!!"
- **Mobile Optimized**: Works on desktop but optimized for mobile and tablet

## Getting Started

### Install Dependencies

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

Then open your browser to the URL shown (typically `http://localhost:5173`)

### Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

## How to Play

1. Choose the number of human players (1-4) and CPU difficulty
2. A random player is selected to start
3. Click/tap an empty space to place your symbol
4. Get three of your symbols in a row to win
5. Computer players automatically take their turn after a 1-second delay

## Tech Stack

- **TypeScript**: Type-safe game logic
- **Tailwind CSS**: Utility-first styling
- **GSAP**: Animation library
- **Vite**: Fast build tool and dev server
- **Web Audio API**: Synthesized sound effects

## Game Rules

- **Win Condition**: Three symbols in a row (horizontal, vertical, or diagonal)
- **Draw Condition**: All 25 spaces filled with no winner
- **Turn Order**: Rotates through all four players

Enjoy the game! 🎮
