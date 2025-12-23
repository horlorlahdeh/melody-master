# Melody Master 🎵

A vocal training game where players sing the correct notes to overcome obstacles and progress through levels!

## Overview

Melody Master is an interactive web-based game that combines vocal training with gaming mechanics. Players use their voice to control a character, singing specific musical notes to pass through platforms and open gates. As you progress through levels, the notes get higher and more challenging!

## Features

### 🎤 Voice-Controlled Gameplay
- Real-time pitch detection using the Pitchfinder library
- Microphone input to control character movement
- Visual feedback showing current pitch and frequency

### 🎮 Progressive Difficulty
- **Level 1 (Easy)**: Warm up with simple notes (C4, E4, G4)
- **Level 2 (Medium)**: Higher notes and faster pace (D4, F4, A4, C5)
- **Level 3 (Hard)**: Challenging high notes (E4, G4, B4, D5, F5)

### 🎵 Musical Features
- Musical staff notation showing target notes
- Visual indicators with colors and shapes
- Real-time pitch visualizer
- Note labels on obstacles

### 🎯 Game Mechanics
- **Moving Platforms**: Reach platforms by singing the correct note
- **Gates**: Open gates by matching your pitch to the required note
- **Scoring System**: Earn points for each obstacle completed
- **Progress Tracking**: Your progress is saved to the database

### 🏆 Additional Features
- Leaderboard showing top players
- Tutorial with instructions
- Level selection screen
- Completion dialogs with retry and next level options

## Tech Stack

### Frontend
- **React** - UI framework
- **React Router** - Navigation
- **Pitchfinder** - Real-time pitch detection
- **Canvas API** - Game rendering
- **Tailwind CSS** - Styling
- **Shadcn/UI** - UI components
- **Fredoka & Quicksand** fonts - Typography

### Backend
- **FastAPI** - REST API
- **MongoDB** - Database
- **Motor** - Async MongoDB driver
- **Pydantic** - Data validation

## Design System

The app features a **Neo-Pop** design style with:
- Playful, vibrant colors (Electric Blue, Hot Pink, Cream backgrounds)
- Thick borders and hard shadows for a cartoon-like feel
- Fredoka font for headings (playful, rounded)
- Quicksand font for body text
- Smooth animations and micro-interactions

## How to Play

1. **Allow Microphone Access**: The game needs your microphone to detect your singing
2. **Choose a Level**: Start with Level 1 to warm up your voice
3. **Sing the Target Notes**: Look at the musical staff to see which notes you need to hit
4. **Pass Obstacles**: Your character moves forward automatically. Sing the correct note when near an obstacle to pass it
5. **Complete the Level**: Pass all obstacles to complete the level and unlock the next one

## Game Controls

- **Voice**: Singing higher notes moves your character up, lower notes move down
- **No keyboard/mouse needed during gameplay**: Everything is controlled by your voice!

## API Endpoints

### Levels
- `GET /api/levels` - Get all available levels
- `GET /api/levels/{level_number}` - Get a specific level
- `POST /api/levels` - Create a new level (admin)
- `POST /api/init-levels` - Initialize default levels

### Progress & Leaderboard
- `POST /api/progress` - Save player progress
- `GET /api/progress/{user_id}` - Get user's progress history
- `GET /api/leaderboard` - Get top 10 players

## Development

### Prerequisites
- Node.js and Yarn
- Python 3.8+
- MongoDB

### Installation
```bash
# Install frontend dependencies
cd frontend
yarn install

# Install backend dependencies
cd backend
pip install -r requirements.txt
```

### Running the App
The app is configured to run automatically with supervisor. Access it at the provided URL.

## Game Mechanics Details

### Pitch Detection
- Uses the YIN algorithm via Pitchfinder library
- Detects frequencies from 20 Hz to 4000 Hz
- Converts frequencies to musical note names (e.g., C4, D#5)
- Real-time processing with <100ms latency

### Scoring
- 50 points per completed obstacle
- Passing score varies by level difficulty
- Progress is saved to MongoDB

### Visual Feedback
- Green highlights when you hit the correct note
- Red ring when near an obstacle with wrong pitch
- Orange highlights for the next target obstacle
- Progress bar showing completion status

## Tips for Players

1. **Warm up your voice** before starting
2. **Use the pitch visualizer** to see if you're on the right note
3. **Start with Level 1** to get comfortable with the mechanics
4. **Green means go** - when notes turn green on the staff, you're hitting the right pitch
5. **Take your time** - there's no time limit, focus on accuracy

## Future Enhancements

Potential improvements for the game:
- More levels with complex note patterns
- Customizable difficulty settings
- Multiplayer mode
- Practice mode for specific notes
- Achievement system
- Custom level creator
- Mobile app version

## Credits

Built with ❤️ using the Emergent platform
Design inspired by Nintendo's playful aesthetic
