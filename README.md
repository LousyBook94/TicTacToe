# 🎮 Epic Tic Tac Toe AI

An advanced, feature-rich Tic Tac Toe game built as a Progressive Web App (PWA) with multiple game modes, adaptive AI difficulty, and stunning visual effects!

![Tic Tac Toe Game](https://img.shields.io/badge/Game-TicTacToe-blue?style=for-the-badge&logo=game&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-Ready-green?style=for-the-badge&logo=pwa&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow?style=for-the-badge&logo=javascript&logoColor=white)

## ✨ Features

### 🎯 Game Modes
- **Classic (3x3)**: Traditional Tic Tac Toe gameplay
- **4x4 Board**: Larger grid, first to get 4 in a row wins
- **5x5 Board**: Ultimate challenge with 5x5 grid
- **Time Attack**: 30-second timer for fast-paced action
- **Blitz**: Ultra-fast 10-second timer mode

### 🤖 AI Difficulties
- **Easy**: Mostly random with occasional smart moves
- **Medium**: 70% optimal play, balanced challenge
- **Hard**: 98% optimal play, nearly unbeatable
- **Adaptive**: AI learns from your performance and adjusts difficulty
- **Custom**: Set your own optimal play percentage (0-100%)
- **Impossible**: 100% optimal play with instant responses

### 🎨 Visual Effects
- Epic mouse tracking with particle trails
- Confetti animations for victories
- Holographic overlay effects
- Responsive design with neon theme
- Smooth animations and transitions

### 📱 PWA Features
- Installable as a standalone app
- Works offline with service worker
- Fast loading and caching
- Mobile-optimized interface

## 🚀 How to Play

1. **Choose Game Mode**: Select from Classic, 4x4, 5x5, Time Attack, or Blitz
2. **Set AI Difficulty**: Pick your challenge level from Easy to Impossible
3. **Make Your Move**: Click on any empty cell to place your X
4. **Win Condition**: Get 3 (or 4/5 depending on mode) in a row horizontally, vertically, or diagonally
5. **Score Tracking**: Keep track of your wins, losses, and ties

### 🎛️ Adaptive AI
The Adaptive AI mode learns from your gameplay:
- Gets harder when you win frequently
- Gets easier when you struggle
- Shows live performance stats
- Adjustable sensitivity controls

## 🛠️ Installation

### Option 1: Play Online
Visit the live demo: [GitHub Pages Link](https://lousybook94.github.io/TicTacToe)

### Option 2: Install as PWA
1. Open the game in a modern browser (Chrome, Firefox, Safari, Edge)
2. Look for the "Install App" button or browser install prompt
3. Click install to add to your home screen
4. Play offline anytime!

### Option 3: Local Development
```bash
# Clone the repository
git clone https://github.com/notlousybook/TicTacToe.git

# Navigate to the project
cd TicTacToe

# Open index.html in your browser
# Or use a local server for PWA features
python -m http.server 8000
# Then visit http://localhost:8000
```

## 📁 Project Structure

```
TicTacToe/
├── index.html          # Main HTML file
├── styles.css          # Game styling and animations
├── game.js             # Core game logic and AI
├── epic-mouse-tracker.js # Mouse effects and interactions
├── manifest.json       # PWA manifest
├── sw.js               # Service worker for offline functionality
├── icon-192.png        # PWA icon (192x192)
├── icon-512.png        # PWA icon (512x512)
└── README.md           # This file
```

## 🎮 Controls

- **Mouse**: Click on cells to make moves
- **Game Mode Dropdown**: Change game type
- **Difficulty Dropdown**: Adjust AI strength
- **New Game Button**: Start fresh game
- **AI First Button**: Let AI make the first move (in some modes)

## 🤖 AI Algorithm

The AI uses advanced algorithms including:
- Minimax algorithm with alpha-beta pruning
- Heuristic evaluation functions
- Adaptive difficulty scaling
- Performance-based learning
- Custom optimal play percentages

## 🎨 Technologies Used

- **HTML5**: Semantic markup and PWA support
- **CSS3**: Animations, flexbox, and responsive design
- **JavaScript (ES6+)**: Game logic, AI, and DOM manipulation
- **Service Workers**: Offline functionality
- **Web App Manifest**: PWA installation

## 📊 Game Stats

Track your performance with built-in statistics:
- Win/Loss/Tie ratios
- Performance scores in Adaptive mode
- Current optimal play percentages
- Sensitivity adjustments

## 🔧 Customization

### Difficulty Settings
Adjust the AI behavior by modifying variables in `game.js`:
```javascript
// Example: Change default optimal play
const DEFAULT_OPTIMAL = 70; // 0-100%
```

### Visual Effects
Customize animations in `styles.css` or `epic-mouse-tracker.js` for different themes and effects.

## 🤝 Contributing

Feel free to fork this project and submit pull requests! Ideas for improvements:
- Additional game modes
- New AI algorithms
- More visual effects
- Multiplayer support
- Tournament modes

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- Built with passion for game development
- Inspired by classic Tic Tac Toe with modern twists
- Thanks to the web development community for PWA resources

---

**Enjoy the game! 🎉 May the best strategist win! 🏆**

*Made with ❤️ and lots of ☕*