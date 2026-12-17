console.log("Let\'s write JavaScript codes.");

// use this instead of creating new Audio object every time, so that we can pause the current song when a new song is played. Also, we can use this to get the current time of the song and update the seekbar accordingly.
let currentSong = new Audio();
let currFolder;
let songs = [];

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

// function to get the list of songs from the Songs folder
async function getSongs(folder) {
    currFolder = folder;
    // let a = await fetch(`http://127.0.0.1:5500/${folder}/`); // only works in local server

    let a = await fetch(`/${folder}/`);
    let response = await a.text();

    let div = document.createElement("div");
    div.innerHTML = response;
    let as = div.getElementsByTagName("a");

    songs = [];
    for (let i = 0; i < as.length; i++) {
        const element = as[i];
        if (element.href.endsWith(".mp3")) {
            songs.push(element.href.split(`/${folder}/`).pop());
        }
    }

    // show all songs of the current folder in library list
    let songUL = document.querySelector(".songList").getElementsByTagName("ul")[0];
    songUL.innerHTML = ""; // clear the list before adding new songs
    for (const song of songs) {
        let songName = song.replaceAll("%20", " ").slice(0, -4); // remove .mp3 extension with slice
        songUL.innerHTML += `<li> 
                                <img class="invert" src="SVGs/music.svg" alt="music icon" width="20px">
                                <div class="info">
                                    <h3>${songName}</h3>
                                    <p>Sid</p>
                                </div>
                                <img class="playButtonLib invert" src="SVGs/playButton.svg" alt="Play Now" width="20px">
                            </li>`;
    }

    // Attach event listener to each song in the library list

    // Array.from(document.querySelectorAll(".playButtonLib")).forEach((button, index) => { // efficient maybe
    //     button.addEventListener("click", () => {
    //         let audio = new Audio(`/${folder}/` + songs[index]);
    //         console.log("Playing song:", songs[index]);
    //         console.log("Playing song:", li.getElementsByTagName("h3")[0].innerText);
    //         audio.play();
    //     });
    // });

    // Array.from(document.querySelectorAll(".songList ul li")).forEach((li, index) => { // works, but not efficient
    Array.from(document.querySelector(".songList").getElementsByTagName("li")).forEach((e) => {
        e.addEventListener("click", () => {
            let clickedSong = e.querySelector(".info").firstElementChild.innerText;
            playMusic(clickedSong);
        });
    });

    return songs;
}

// function to play the song, and update the song name in the player
function playMusic(track, pause = false) {
    // let audio = new Audio("Songs/" + track + ".mp3");
    currentSong.src = `/${currFolder}/` + track + ".mp3";
    if (!pause) {
        currentSong.play();
        let playBtn = document.getElementById("playBtn");
        playBtn.src = "SVGs/audioPause.svg"; // change play button to pause button
    }
    document.querySelector(".songInfo").innerText = track; // update song name in the player
    document.querySelector(".songTime").innerText = "0:00 / 0:00";
}

async function displayAlbums() {
    let a = await fetch(`./Songs/`);
    let response = await a.text();
    if (!response) {
        console.error("Failed to fetch albums from /Songs/");
        return;
    }
    let div = document.createElement("div");
    div.innerHTML = response;
    let anchors = div.getElementsByTagName("a");
    console.log(anchors);

    // async code is causing a problem after innerHTML is used, so we'll use a for loop 
    let cardContainer = document.querySelector(".cardContainer");
    let anchorArray = Array.from(anchors);
    for (let i = 0; i < anchorArray.length; i++) {
        let e = anchorArray[i];
        if (e.href.includes("Songs/")) {
            let folder = e.href.split('/').pop();
            let a = await fetch(`/Songs/${folder}/info.json`); // metadata of folder(album)
            let response = await a.json();
            cardContainer.innerHTML += `
                <div data-folder="Songs/${folder}" class="card">
                    <img src="Songs/${folder}/cover.jpg" alt="${folder} cover pic">
                        <div class="playlistPlay">
                            <img src="SVGs/playButton.svg" alt="Play">
                        </div>
                        <h2>${response.title}</h2>
                        <p>${response.description}</p>
                </div>`
        }
    }

    "If we place event listener outside this function, it will not work because the cards are not created yet when the event listener is attached."
    // Load Playlist when a card is clicked
    document.querySelectorAll(".card").forEach(card => {
        card.addEventListener("click", async () => {
            songs = await getSongs(card.dataset.folder);
            document.querySelectorAll(".playlistPlay").forEach(btn => {
                btn.addEventListener("click", () => {
                    playMusic(songs[0].replaceAll("%20", " ").slice(0, -4), false);
                    // play first song in the list if play button is clicked, or if the card is clicked, then just load the playlist without playing the first song. false means it will play immediately
                });
            });
        });
    });

}

async function main() {
    // // get default list of songs(not good looking)
    // await getSongs("Songs/AW");
    // playMusic(songs[0].replaceAll("%20", " ").slice(0, -4), true); // play first song in the list

    // Display all the albums in the page
    displayAlbums();

    // // Load Playlist when a card is clicked(won't work outside displayAlbums())
    // document.querySelectorAll(".card").forEach(card => {
    //     card.addEventListener("click", async () => {
    //         songs = await getSongs(card.dataset.folder);
    //     });
    // });

    // event listener for play button
    let playBtn = document.getElementById("playBtn");
    // id can be used directly to get the element by id, BUT, use querySelector to get the element by id(avoids future issues)
    playBtn.addEventListener("click", () => {
        if (currentSong.paused) {
            currentSong.play();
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
                currentSong.play();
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
            currentSong.play();
            return;
        }
        let currentSongFile = currentSong.src.split("/").pop();
        let currentIndex = songs.indexOf(currentSongFile);
        if (currentIndex === 0) { // if current song is the first song, restart it
            currentSong.currentTime = 0;
            currentSong.play();
            return;
        }
        let prevSongName = decodeURIComponent(songs[currentIndex - 1]).slice(0, -4);
        playMusic(prevSongName);
    });

    // event listener for next button
    let nextBtn = document.getElementById("nextBtn");
    nextBtn.addEventListener("click", () => {
        let currentSongFile = currentSong.src.split("/").pop();
        let currentIndex = songs.indexOf(currentSongFile);
        if (currentIndex < songs.length - 1) { // move to next song till last song/index
            let nextSongName = decodeURIComponent(songs[currentIndex + 1]).slice(0, -4);
            playMusic(nextSongName);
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