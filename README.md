# EchoGalaxy

EchoGalaxy is a lightweight, Spotify-inspired music player built with plain HTML, CSS, and JavaScript. It loads playlist cards and tracks from local JSON manifests, then provides an in-browser audio player with playback, seeking, volume, and mobile navigation controls.

## Features

- Album cards loaded dynamically from `songs/songs.json`
- Album metadata and cover art loaded from each album folder
- Play and pause for the selected track
- Previous and next track controls
- Previous button restarts the current track after five seconds or while paused
- Seek bar with elapsed and total playback time
- Volume slider and mute/unmute control
- Tap the Space key to play or pause
- Hold Space for 500 ms to temporarily play at 2x speed
- Responsive desktop and mobile layouts
- Mobile sidebar navigation with hamburger and close controls

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript
- HTML5 `<audio>` API
- JSON manifests

## Getting Started

### Prerequisites

- A modern web browser
- A local web server (recommended so the browser can load JSON and audio files)

### Run the Project

1. Clone or download this repository.
2. Open `Project_SPOTIFY_CLONE` in Visual Studio Code.
3. Start the project with the Live Server extension, or serve the folder with any static web server.
4. Open `index.html` through the local server.

Example with Node.js installed:

```bash
npx serve Project_SPOTIFY_CLONE
```

### Live Demo

https://sidhant701.github.io/EchoGalaxy/

## Project Structure

```text
Project_SPOTIFY_CLONE/
├── index.html
├── script.js
├── favicon.ico
├── futureFix.txt
├── css/
│   ├── style.css
│   └── utility.css
├── songs/
│   ├── songs.json
│   ├── AW/
│   ├── Maroon 5/
│   └── Random Songs/
├── SVGs/
├── copilot_code/
│   ├── ind2.html
│   ├── script2.js
│   └── style2.css
├── .vscode/
│   └── settings.json
└── README.md
```

## Usage

1. Select a playlist card to load its songs into **Your Library**.
2. Click a song in the library to play it.
3. Use the play, previous, and next buttons in the bottom player.
4. Drag the seek bar or adjust the volume slider to control playback.
5. On smaller screens, use the hamburger menu to open the library and the close icon to hide it.

## Adding Music

Each album folder under `songs/` should contain:

- One or more `.mp3` files
- `cover.jpg`
- `info.json`

The album metadata format is:

```json
{
  "title": "Album Title",
  "description": "Album description."
}
```

Register the album and its tracks in `songs/songs.json`:

```json
{
  "albums": [
    {
      "folder": "Album Folder",
      "songs": [
        "Track One.mp3",
        "Track Two.mp3"
      ]
    }
  ]
}
```

Folder names and MP3 filenames must match the JSON manifest exactly. The application URL-encodes album and track paths when loading them.

## Additional Files

`copilot_code/` contains a separate prototype with a sidebar, sample remote tracks, track selection, play/pause, and progress controls. It is not used by the main `index.html` page.

## Contributing

Contributions are welcome. Fork the repository, create a branch, and submit a pull request with your changes.

## License

This project is for educational and personal use.