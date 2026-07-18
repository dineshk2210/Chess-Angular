# ♛ Chess - Angular Multiplayer Chess Game

A fully functional chess game built with **Angular** and **Firebase**, featuring local play, puzzles, and real-time online multiplayer.

🔗 **Live Demo:** [https://dineshchess-ab0ee.web.app](https://dineshchess-ab0ee.web.app)

🔥 **Firebase Console:** [https://console.firebase.google.com/project/dineshchess-ab0ee/overview](https://console.firebase.google.com/project/dineshchess-ab0ee/overview)

🗄️ **Firestore Database:** [https://console.firebase.google.com/project/dineshchess-ab0ee/firestore](https://console.firebase.google.com/project/dineshchess-ab0ee/firestore)

> ⚠️ **Important:** The app is fully cloud-hosted — closing your terminal or shutting down your computer does NOT affect it. Firebase Hosting and Firestore run 24/7 on Google's servers. However, Firestore **test mode expires after 30 days**. To extend it, go to Firebase Console → Firestore → Rules and update the expiry date.

---

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Step 1: Create the Angular Project](#step-1-create-the-angular-project)
- [Step 2: Project Structure](#step-2-project-structure)
- [Step 3: Install Dependencies](#step-3-install-dependencies)
- [Step 4: Set Up Firebase](#step-4-set-up-firebase)
- [Step 5: Run Locally](#step-5-run-locally)
- [Step 6: Build for Production](#step-6-build-for-production)
- [Step 7: Deploy to Firebase Hosting](#step-7-deploy-to-firebase-hosting)
- [How to Play](#how-to-play)
- [Chess Rules Implemented](#chess-rules-implemented)
- [Project Architecture](#project-architecture)
- [Troubleshooting](#troubleshooting)

---

## ✨ Features

- **Local Play** — Play chess against a friend on the same device
- **Puzzles** — Solve 6 chess puzzles (mate-in-1, mate-in-2, forks, pins)
- **Online Multiplayer** — Play with anyone in the world using a game code
- **Real-time Sync** — Moves appear instantly on both players' screens via Firebase
- **Full Chess Rules** — All standard chess rules implemented
- **Responsive Design** — Works on desktop, tablet, and mobile
- **Modern UI** — Dark theme with smooth animations

---

## 🛠 Tech Stack

| Technology | Purpose |
|-----------|---------|
| Angular 22 | Frontend framework |
| TypeScript | Programming language |
| Firebase Firestore | Real-time database for multiplayer |
| Firebase Hosting | Free deployment/hosting |
| CSS3 | Styling with responsive design |

---

## 📦 Prerequisites

Before you start, make sure you have these installed:

1. **Node.js** (version 22 or later)
   - Download from: https://nodejs.org/
   - Check version: `node --version`

2. **npm** (comes with Node.js)
   - Check version: `npm --version`

3. **Angular CLI**
   ```bash
   npm install -g @angular/cli
   ```

4. **Firebase CLI** (for deployment)
   ```bash
   npm install -g firebase-tools
   ```

5. **Git**
   - Download from: https://git-scm.com/

---

## Step 1: Create the Angular Project

```bash
# Create a new Angular project
ng new Chess --style css --routing

# Navigate into the project
cd Chess
```

This creates the basic Angular project structure with routing enabled.

---

## Step 2: Project Structure

Here's how the project is organized:

```
Chess-Angular/
├── src/
│   ├── app/
│   │   ├── chess-board/          # Main chess game (local play)
│   │   │   ├── chess-board.ts    # Game logic (moves, check, checkmate)
│   │   │   ├── chess-board.html  # Board template
│   │   │   └── chess-board.css   # Board styles
│   │   │
│   │   ├── chess-pieces/         # Chess piece component
│   │   │   ├── chess-pieces.ts   # Piece display component
│   │   │   ├── chess-pieces.html # Piece template (renders Unicode symbols)
│   │   │   └── chess-pieces.css  # Piece styles
│   │   │
│   │   ├── puzzles/              # Chess puzzles feature
│   │   │   ├── puzzles.ts        # Puzzle logic and puzzle data
│   │   │   ├── puzzles.html      # Puzzle page template
│   │   │   └── puzzles.css       # Puzzle styles
│   │   │
│   │   ├── lobby/                # Multiplayer lobby (create/join game)
│   │   │   ├── lobby.ts          # Create game, join game logic
│   │   │   ├── lobby.html        # Lobby UI
│   │   │   └── lobby.css         # Lobby styles
│   │   │
│   │   ├── multiplayer-board/    # Online multiplayer chess board
│   │   │   ├── multiplayer-board.ts   # Multiplayer game logic + Firebase sync
│   │   │   ├── multiplayer-board.html # Multiplayer board template
│   │   │   └── multiplayer-board.css  # Multiplayer board styles
│   │   │
│   │   ├── firebase.ts           # Firebase configuration
│   │   ├── game.service.ts       # Firebase game service (create/join/sync)
│   │   ├── app.ts                # Root component
│   │   ├── app.html              # Root template (nav + router)
│   │   ├── app.css               # Nav bar styles
│   │   └── app.routes.ts         # Route definitions
│   │
│   ├── styles.css                # Global styles
│   └── index.html                # HTML entry point
│
├── firebase.json                  # Firebase hosting config
├── .firebaserc                    # Firebase project reference
├── package.json                   # Dependencies
└── README.md                      # This file
```

---

## Step 3: Install Dependencies

```bash
# Navigate to the project folder
cd Chess-Angular

# Install Angular dependencies
npm install

# Install Firebase SDK
npm install firebase
```

### What each dependency does:

- **firebase** — Connects to Firebase Firestore for real-time multiplayer

---

## Step 4: Set Up Firebase

### 4.1 Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"**
3. Enter a project name (e.g., `my-chess-game`)
4. Click **Continue** → **Create Project**

### 4.2 Create Firestore Database

1. In Firebase Console, click **"Build"** → **"Firestore Database"**
2. Click **"Create database"**
3. Select a location closest to you (e.g., `asia-south1` for India)
4. Choose **"Start in test mode"** (allows reads/writes without authentication)
5. Click **"Create"**

### 4.3 Get Firebase Config

1. Go to **Project Settings** (gear icon) → **General**
2. Scroll down to **"Your apps"** → click the web icon (`</>`)
3. Register your app (name it anything)
4. You'll get a config object like this:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};
```

### 4.4 Add Config to Your Project

Create `src/app/firebase.ts` and paste your config:

```typescript
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
```

---

## Step 5: Run Locally

```bash
# Start the development server
ng serve

# Or to make it accessible on your local network (for phone testing):
ng serve --host 0.0.0.0 --port 4200
```

Open your browser and go to: **http://localhost:4200**

---

## Step 6: Build for Production

```bash
ng build
```

This creates optimized files in the `dist/chess/browser/` folder.

---

## Step 7: Deploy to Firebase Hosting

### 7.1 Login to Firebase

```bash
firebase login
```

This opens a browser for Google sign-in. Use the same account you created the Firebase project with.

### 7.2 Initialize Firebase Hosting

Create `firebase.json` in your project root:

```json
{
  "hosting": {
    "public": "dist/chess/browser",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  }
}
```

Create `.firebaserc` in your project root:

```json
{
  "projects": {
    "default": "your-project-id"
  }
}
```

### 7.3 Deploy

```bash
# Build first
ng build

# Deploy to Firebase
firebase deploy --only hosting
```

You'll get a live URL like: `https://your-project-id.web.app` 🎉

---

## 🎮 How to Play

### Local Play (♔ Play tab)
1. Open the app
2. White moves first — click a piece, then click where to move
3. Players alternate turns on the same device

### Puzzles (♟ Puzzles tab)
1. Click the **Puzzles** tab
2. Read the puzzle description (e.g., "White to move. Mate in 1")
3. Find and make the correct move
4. Use the **Hint** button if stuck
5. Navigate between puzzles with ← →

### Online Multiplayer (⚔ Online tab)
1. **Player 1:** Click "Create Game" → gets a 6-character code
2. **Player 1:** Share the code with a friend and click "Enter Game"
3. **Player 2:** Enter the code → click "Join Game"
4. Play in real-time! Moves sync instantly via Firebase

---

## ♟ Chess Rules Implemented

| Rule | Status |
|------|--------|
| Pawn movement (1 & 2 squares) | ✅ |
| Pawn diagonal capture | ✅ |
| En passant | ✅ |
| Pawn promotion (Queen/Rook/Bishop/Knight) | ✅ |
| Rook movement (horizontal/vertical) | ✅ |
| Bishop movement (diagonal) | ✅ |
| Queen movement (all directions) | ✅ |
| Knight movement (L-shape) | ✅ |
| King movement (one square) | ✅ |
| Castling (kingside & queenside) | ✅ |
| Check detection | ✅ |
| Cannot move into check | ✅ |
| Checkmate detection | ✅ |
| Stalemate detection | ✅ |
| Turn enforcement | ✅ |

---

## 🏗 Project Architecture

### How the Chess Logic Works

1. **Board Representation** — The board is a 64-element array (index 0 = a8, index 63 = h1)
2. **Piece Objects** — Each piece has `type`, `color`, `symbol`, and `hasMoved`
3. **Move Generation** — Each piece type has its own move generator:
   - Sliding pieces (Rook, Bishop, Queen) use a shared `getSlidingMoves()` function
   - Knight uses offset-based movement
   - King checks for castling availability
   - Pawn handles forward moves, captures, en passant, and promotion
4. **Legal Move Filtering** — After generating pseudo-legal moves, each move is tested to ensure it doesn't leave the king in check
5. **Game State** — Tracks current turn, check status, checkmate/stalemate

### How Multiplayer Works

```
Player 1 (Browser)              Firebase Firestore              Player 2 (Browser)
       │                              │                              │
       │── Creates game ─────────────►│                              │
       │                              │◄──────────── Joins game ─────│
       │◄── onSnapshot (active) ──────│──── onSnapshot (active) ────►│
       │                              │                              │
       │── Makes move ───────────────►│                              │
       │                              │──── onSnapshot (new board) ──►│
       │                              │                              │
       │                              │◄──────────── Makes move ─────│
       │◄── onSnapshot (new board) ───│                              │
```

- **Firestore Document** stores the complete game state (board, turn, players, status)
- **onSnapshot** listener provides real-time updates to both players
- **SessionStorage** gives each browser tab a unique player ID

---

## 🔧 Troubleshooting

### "Game is stuck on Creating..."
- Check your Firebase Console → Firestore → make sure the database is created
- Check browser console (F12) for error messages
- Make sure Firestore rules are in **test mode**

### "Waiting for opponent to join..." never changes
- Make sure both players are using **different browser tabs** (sessionStorage is per-tab)
- Check Firebase Console → Firestore → Data → verify the game document exists
- Check if `players.black` field has a value after joining

### Board looks broken on mobile
- Make sure you're using the latest deployed version
- Try clearing browser cache (Ctrl+Shift+R)

### Firebase deploy fails
- Run `firebase login` first
- Make sure `.firebaserc` has the correct project ID
- Make sure `dist/chess/browser/` exists (run `ng build` first)

### Firestore permission denied
- Go to Firebase Console → Firestore → Rules
- Set rules to test mode:
  ```
  rules_version = '2';
  service cloud.firestore {
    match /databases/{database}/documents {
      match /{document=**} {
        allow read, write: if true;
      }
    }
  }
  ```
- ⚠️ **Note:** Test mode expires after 30 days. Extend it in the Rules tab.

---

## 📝 Commands Cheat Sheet

```bash
# Run locally
ng serve

# Build for production
ng build

# Deploy to Firebase
firebase deploy --only hosting

# Check Firebase login status
firebase projects:list

# Install dependencies
npm install
```

---

## 📄 License

This project is open source and available for educational purposes.

---

## 👨‍💻 Author

**dineshk2210** — [GitHub](https://github.com/dineshk2210)
