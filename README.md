# ⏱️ Stopwatch Pro — Task 02

> A modern, interactive stopwatch web application built with pure **HTML**, **CSS**, and **JavaScript**. No frameworks, no dependencies — just clean, precision-crafted front-end code.

---

## 📸 Preview

![Stopwatch Pro UI](https://raw.githubusercontent.com/Ansh181005/StopWatch_Web_App/main/preview.png)

---

## 🚀 Features

| Feature | Description |
|---|---|
| ▶️ **Start / Pause** | Begin or freeze the timer at any moment |
| 🔄 **Resume** | Continue from exactly where you paused |
| ↺ **Reset** | Clear the timer and all recorded laps back to zero |
| ⏱️ **Lap Recording** | Capture split times while the timer keeps running |
| 🏆 **Best / Worst Lap** | Automatically highlights the fastest and slowest splits |
| 📊 **Live Stats Bar** | Shows total laps, best split, and worst split in real time |
| 🎯 **Animated Ring** | SVG progress ring completes one revolution every 60 seconds |
| ⌨️ **Keyboard Shortcuts** | Control the stopwatch without touching the mouse |

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
|---|---|
| `Space` | Start / Pause |
| `L` | Record a lap (while running) |
| `R` | Reset (while paused / stopped) |

---

## 🗂️ Project Structure

```
StopWatch_Web_App/
├── index.html   # App structure and semantic HTML markup
├── style.css    # Dark futuristic theme, glassmorphism, animations
└── script.js    # All stopwatch logic — timer, laps, ring, particles
```

---

## 🛠️ Tech Stack

- **HTML5** — semantic structure, ARIA roles for accessibility
- **Vanilla CSS3** — CSS custom properties, glassmorphism, keyframe animations
- **Vanilla JavaScript (ES6+)** — `requestAnimationFrame` for smooth 60fps updates, `performance.now()` for high-resolution timing

---

## ▶️ Getting Started

No build step or server required. Simply open the file in any modern browser:

```bash
# Clone the repository
git clone https://github.com/Ansh181005/StopWatch_Web_App.git

# Open directly in browser
cd StopWatch_Web_App
start index.html       # Windows
open index.html        # macOS
xdg-open index.html    # Linux
```

Or just double-click `index.html` in your file explorer.

---

## 🎨 Design Highlights

- **Dark futuristic theme** — deep `#05020f` background with purple/indigo/cyan accents
- **Glassmorphism panels** — frosted-glass stats bar and lap list with `backdrop-filter`
- **Animated particle field** — 18 floating particles generated dynamically via JS
- **Glowing orbs** — three large blurred radial gradients providing ambient depth
- **SVG ring indicator** — 60-tick-mark clock face with animated gradient stroke
- **Orbitron font** — sci-fi monospace for the time display; Inter for UI copy
- **Color-coded laps** — green highlight for the best split, red for the worst

---

## 📐 How It Works

```
start() → records performance.now() as startTime
        → requestAnimationFrame loop updates display every frame

pause() → saves elapsed = elapsed + (now - startTime)
        → cancels animation frame

lap()   → captures (elapsed + delta) as total
        → calculates split = total - lapStartTime
        → pushes to laps[] and re-renders the list

reset() → cancels frame, zeroes all state, clears lap list
```

The ring animation maps `(elapsed % 60000) / 60000` → `strokeDashoffset` for a smooth sweep.

---

## ♿ Accessibility

- `role="timer"` and `aria-live="polite"` on the time display
- All buttons have descriptive `aria-label` attributes
- ARIA roles on the lap list (`role="listitem"`)
- Full keyboard operability without a mouse

---

## 📋 Task Requirements Checklist

- [x] Built with HTML, CSS, and JavaScript
- [x] HTML structures the application elements
- [x] Start function implemented
- [x] Pause function implemented
- [x] Reset function implemented
- [x] Lap time tracking implemented
- [x] Lap times displayed to the user
- [x] Users can accurately measure and record time intervals
- [x] Interactive and user-friendly interface

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<p align="center">Made with ❤️ as part of <strong>Task – 02</strong> · Stopwatch Web Application</p>
