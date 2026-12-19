console.log("Let\'s write JavaScript codes.");

// use this instead of creating new Audio object every time, so that we can pause the current song when a new song is played. Also, we can use this to get the current time of the song and update the seekbar accordingly.
let currentSong = new Audio();
let currFolder;
let songs = [];
let currentTrack;
let albums = [];

// can be harmful if the path contains special characters, or is a not a relative path, or already encoded, so use this only for the song paths in the albums manifest
function getAssetPath(path) {
    return path.split("/").map(encodeURIComponent).join("/");
}

function playCurrentSong() {
    const playPromise = currentSong.play();
    if (playPromise) {
        playPromise.catch(error => {
            if (error.name !== "AbortError") {
                console.error("Unable to play audio:", error);
            }
        });
    }
}

function secToMinSec(s) {
    if (isNaN(s) || s < 0) {
        return "0:00";
    }
    const min = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${min}:${sec < 10 ? "0" : ""}${sec}`;
}

"May not require this"
// function secToHourMinSec(s) {
//     if(isNaN(s) || s < 0) {
//         return "0:00:00";
//     }
//     const hour = Math.floor(s / 3600);
//     if (hour > 0) {
//         const minSec = secToMinSec(s % 3600);
//         return `${hour}:${minSec}`;
//     }
//     return secToMinSec(s);
// }

// Get the list of songs from the album manifest because static hosts do not list directory contents.
function getSongs(folder) {
    const album = albums.find(item => item.folder === folder);
    if (!album) {
        throw new Error(`Album "${folder}" was not found in songs/songs.json`);
    }
    currFolder = `songs/${folder}`;
    songs = album.songs;

    // show all songs of the current folder in library list
    let songUL = document.querySelector(".songList").getElementsByTagName("ul")[0];
    songUL.innerHTML = ""; // clear the list before adding new songs
    for (const song of songs) {
        let songName = song.slice(0, -4); // remove .mp3 extension
        songUL.innerHTML += `<li> 
                                <img class="invert" src="SVGs/music.svg" alt="music icon" width="20px">
                                <div class="info">
                                    <h3>${songName}</h3>
                                    <p>Sid</p>
                                </div>
                                <img class="playButtonLib invert" src="SVGs/playButton.svg" alt="Play Now" width="20px">
                            </li>`;
    }

    Array.from(document.querySelector(".songList").getElementsByTagName("li")).forEach((item, index) => {
        item.addEventListener("click", () => {
            playMusic(songs[index]);
        });
    });

    return songs;
}

// function to play the song, and update the song name in the player
function playMusic(track, pause = false) {
    currentTrack = track;
    currentSong.src = `./${getAssetPath(`${currFolder}/${track}`)}`;
    if (!pause) {
        playCurrentSong();
    }
    document.querySelector(".songInfo").innerText = track.slice(0, -4); // update song name in player
    document.querySelector(".songTime").innerText = "0:00 / 0:00";
}

async function displayAlbums() {
    let cardContainer = document.querySelector(".cardContainer");
    let res = await fetch(`./songs/songs.json`);
    if (!res.ok) {
        throw new Error(`Unable to load songs/songs.json: ${res.status}`);
    }
    let data = await res.json();
    if (!data || !Array.isArray(data.albums)) {
        throw new Error("Invalid album manifest in songs/songs.json");
    }
    albums = data.albums;
    let cardsHTML = "";
    for (const album of data.albums) {
        let folder = album.folder;
        let encodedFolder = getAssetPath(`songs/${folder}`);

        let a = await fetch(`./${encodedFolder}/info.json`); // metadata of folder(album)
        if (!a.ok) {
            throw new Error(`Unable to load album metadata for "${folder}": ${a.status}`);
        }
        let response = await a.json();
        cardsHTML += `
            <div data-folder="${folder}" class="card">
                <img src="./${encodedFolder}/cover.jpg" alt="${folder} cover pic">
                    <div class="playlistPlay">
                        <img src="SVGs/playButton.svg" alt="Play">
                    </div>
                    <h2>${response.title}</h2>
                    <p>${response.description}</p>
            </div>`;
    }
    cardContainer.innerHTML = cardsHTML;

    // load playlist when a card is clicked
    cardContainer.addEventListener("click", event => {
        const card = event.target.closest(".card"); // get closest(parent) card element to clicked target
        if (!card || !cardContainer.contains(card)) return;

        getSongs(card.dataset.folder); // reads data-folder attribute of the card(refer HTML code)
        // play first song of playlist when its play button is clicked and the songs folder isn't empty
        if (event.target.closest(".playlistPlay") && songs.length > 0) {
            playMusic(songs[0]);
        }
    });
}

async function main() {
    // Display all the albums in the page
    displayAlbums().catch(error => {
        console.error("Failed to display albums:", error);
    });

    // event listener for play button
    let playBtn = document.getElementById("playBtn");
    // id can be used directly to get the element by id, BUT, use querySelector to get the element by id(avoids future issues)
    playBtn.addEventListener("click", () => {
        if (currentSong.paused) {
            playCurrentSong();
        } else {
            currentSong.pause();
        }
    });

    currentSong.addEventListener("pause", () => {
        playBtn.src = "SVGs/playButton.svg";
    });

    currentSong.addEventListener("play", () => {
        playBtn.src = "SVGs/audioPause.svg";
    });


    // spacebar for play/pause and 2x speed
    let spacebarTimer = null;
    let speedBoostActive = false;
    document.addEventListener("keydown", (e) => {
        if (e.code !== "Space") return;
        // ignore spacebar when typing in input or textarea
        if (e.target.matches("input, textarea, [contenteditable='true']")) return;
        e.preventDefault(); // prevent scrolling down when spacebar is pressed
        if (e.repeat) return; // ignore if key is held down
        spacebarTimer = setTimeout(() => {
            currentSong.playbackRate = 2; // set to 2x speed
            speedBoostActive = true;
        }, 500);
    });
    document.addEventListener("keyup", (e) => {
        if (e.code !== "Space") return;
        clearTimeout(spacebarTimer);
        if (speedBoostActive) {
            currentSong.playbackRate = 1; // reset to normal speed
            speedBoostActive = false;
        } else {
            if (currentSong.paused) {
                playCurrentSong();
            } else {
                currentSong.pause();
            }
        }
    });
    // reset speed boost when window loses focus(tab changed/minimized)
    window.addEventListener("blur", () => {
        clearTimeout(spacebarTimer);
        if (speedBoostActive) {
            currentSong.playbackRate = 1;
            speedBoostActive = false;
        }
    });


    // event listener for previous button
    let prevBtn = document.getElementById("prevBtn");
    prevBtn.addEventListener("click", () => {
        // restart if played for more than 5 seconds or paused, else: play prev song
        if (currentSong.currentTime > 5 || currentSong.paused) {
            currentSong.currentTime = 0;
            playCurrentSong();
            return;
        }
        let currentIndex = songs.indexOf(currentTrack);
        if (currentIndex === 0) { // if current song is the first song, restart it
            currentSong.currentTime = 0;
            playCurrentSong();
            return;
        }
        if (currentIndex > 0) {
            playMusic(songs[currentIndex - 1]);
        }
    });

    // event listener for next button
    let nextBtn = document.getElementById("nextBtn");
    nextBtn.addEventListener("click", () => {
        let currentIndex = songs.indexOf(currentTrack);
        if (currentIndex < songs.length - 1) { // move to next song till last song/index
            playMusic(songs[currentIndex + 1]);
        }
    });

    // Listen for timeupdate event to update the seekbar and song time
    // let lastSec = -1;
    currentSong.addEventListener("timeupdate", () => {
        // let currSec = Math.floor(currentSong.currentTime); // used for timeUpdate efficiency, BUT causes the circle to move in steps
        // if (currSec !== lastSec) {
        //     lastSec = currSec;
        document.querySelector(".songTime").innerText = `${secToMinSec(currentSong.currentTime)} / ${secToMinSec(currentSong.duration)}`;
        document.querySelector(".circle").style.left = (currentSong.currentTime / currentSong.duration) * 100 + "%";
        // make the circle animation smooth, refer ".circle" in style.css
        // }
    });

    // Add eventListener to seekbar to change the current time of the song
    // make dragging possible for the circle

    // .REVIEW BELOW CHANGES
    // document.querySelector(".seekbar").addEventListener("mousedown", (e) => {
    //     console.log("Seekbar clicked at: ", e.offsetX, "px");
    //     let seekbar = document.querySelector(".seekbar");
    //     let seekbarWidth = seekbar.offsetWidth;
    //     let clickPosition = e.offsetX;
    //     let clickPercentage = clickPosition / seekbarWidth;
    //     let newTime = clickPercentage * currentSong.duration;
    //     currentSong.currentTime = newTime;
    //     document.querySelector(".circle").style.left = clickPercentage * 100 + "%";
    // });
    // // still has some issues
    // let circle = document.querySelector(".circle");
    // circle.addEventListener("mousedown", (e) => {
    //     e.preventDefault();
    //     let seekbar = document.querySelector(".seekbar");
    //     let seekbarWidth = seekbar.offsetWidth;

    //     // if circle is not at same position as click, then move the circle to the click position before dragging
    //     if(e.offsetX !== circle.offsetLeft) {
    //         circle.style.left = e.offsetX + "px";
    //         cir
    //     }

    //     const onMouseMove = (e) => {
    //         let newLeft = e.clientX - seekbar.getBoundingClientRect().left;
    //         if (newLeft < 0) newLeft = 0;
    //         if (newLeft > seekbarWidth) newLeft = seekbarWidth;
    //         let newTime = (newLeft / seekbarWidth) * currentSong.duration;
    //         currentSong.currentTime = newTime;
    //     };

    //     const onMouseUp = () => {
    //         document.removeEventListener("mousemove", onMouseMove);
    //         document.removeEventListener("mouseup", onMouseUp);
    //     };

    //     document.addEventListener("mousemove", onMouseMove);
    //     document.addEventListener("mouseup", onMouseUp);
    // });
    // .till here

    document.querySelector(".seekbar").addEventListener("click", (e) => {
        let percentVal = e.offsetX / e.target.getBoundingClientRect().width;
        document.querySelector(".circle").style.left = percentVal * 100 + "%";
        currentSong.currentTime = (percentVal * currentSong.duration);
    });


    // event listener for hamburger menu to show hidden left container
    document.getElementById("hamburger").addEventListener("click", () => {
        document.querySelector(".left").style.left = "0%";
    });

    // event listener for close button to hide left container
    document.querySelector(".left .close").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-120%";
    });


// Think about storing volume levels in localStorage
    // // VOLUME CONTROLS
    const volBtn = document.getElementById("volBtn");
    const volumeSlider = document.getElementById("volumeSlider");
    // // without the below 2 lines, both values are at 1 and 100% by default 
    // currentSong.volume = .5; // set default volume to 50%
    // volumeSlider.value = 50; // set default volume slider value to 50
    let lastVol = currentSong.volume > 0 ? currentSong.volume : 1; // store last volume before mute, default to 1 if volume is 0

    function updateVolumeIcon(v) {
        volBtn.src = v === 0 ? "SVGs/mute.svg" : "SVGs/volume.svg";
    }

    // event listener for volume slider
    volumeSlider.addEventListener("input", (e) => {
        // volume can be set from 0 to 1, so divide the value by 100
        const newVol = e.target.value / 100;
        currentSong.volume = newVol;
        currentSong.muted = newVol === 0; // mute if volume is 0

        // unmuting brings back the last non-zero volume
        if (newVol > 0) {
            lastVol = newVol; // update last volume if not muted
        }

        updateVolumeIcon(currentSong.volume);
    });

    // event listener for volume button to mute/unmute
    volBtn.addEventListener("click", () => {
        if (currentSong.volume > 0 && !currentSong.muted) {
            lastVol = currentSong.volume;
            currentSong.volume = 0;
            currentSong.muted = true;
            volumeSlider.value = 0;
        } else {
            // restore to 50% of vol if lastVol is less than 1%, else restore to lastVol
            const restoreVol = lastVol > 0.01 ? lastVol : 0.5;
            currentSong.volume = restoreVol;
            currentSong.muted = false;
            volumeSlider.value = restoreVol * 100; // 100 is used because the slider value is from 0 to 100
        }
        updateVolumeIcon(currentSong.volume);
    });
}


main();