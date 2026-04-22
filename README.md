# Real-Time Gesture-to-Code Assistant

An AI-powered web application that allows you to write and control code using hand gestures.

## Features
- **Smart Editor**: Integrated **CodeMirror** editor with syntax highlighting.
- **Gesture Recognition**: Uses **MediaPipe Hands** to detect static and dynamic gestures.
- **Visual Feedback**: Real-time overlay showing which gesture is detected and what action it triggers.

## Gesture Mappings (v1)

| Gesture | Action / Code Snippet |
|---------|----------------------|
| ✌️ **Victory** | Insert `const x = 0;` |
| 👍 **Thumbs Up** | Insert `console.log("Debug");` |
| ☝️ **Index Up** | Insert `function name() { }` |
| ✊ **Fist** | **Backspace** (Delete character) |
| 👋 **Open Palm** | **Enter** (New Line) |
| 🤘 **Rock/Metal** | Insert `if (condition) { }` |

## Tech Stack
- **Frontend**: HTML5, Vanilla JavaScript
- **Computer Vision**: Google MediaPipe Hands
- **Editor Engine**: CodeMirror 6

## How to Run
1. Serve this directory with a local web server (e.g., `python -m http.server 8001`).
2. Allow camera access.
