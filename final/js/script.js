// Setup
let body = document.body;

function load(name, fallback) {
  try {
    let saved = localStorage.getItem(name);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    return fallback;
  }
}

function save(name, value) {
  try {
    localStorage.setItem(name, JSON.stringify(value));
  } catch (error) {
  }
}

function inRoom(roomName) {
  return body.classList.contains("room-" + roomName);
}

// Room changes
function isHouseLink(link) {
  return link &&
    link.getAttribute("href") &&
    link.getAttribute("href").endsWith(".html") &&
    link.target !== "_blank";
}

function goToRoom(url, addToHistory) {
  body.classList.add("leaving");

  fetch(url)
    .then(function (response) {
      if (!response.ok) throw new Error("not found");
      return response.text();
    })
    .then(function (html) {
      let newPage = new DOMParser().parseFromString(html, "text/html");
      setTimeout(function () {
        document.title = newPage.title;
        body.className = newPage.body.className;
        document.querySelector(".scene").replaceWith(newPage.querySelector(".scene"));
        if (addToHistory) history.pushState({}, "", url);
        window.scrollTo(0, 0);
        setupRoom();
        changeRoomMusic();
      }, 450);
    })
    .catch(function () {
      window.location.href = url;
    });
}

document.addEventListener("click", function (event) {
  let link = event.target.closest("a");
  if (!isHouseLink(link)) return;
  event.preventDefault();
  startMusic();
  goToRoom(link.href, true);
});

window.addEventListener("popstate", function () {
  goToRoom(location.href, false);
});

// Room setup
let art;
let clockTimer;

function setupRoom() {
  art = document.querySelector(".scene-art");

  // Decorations
function random(min, max) {
    return min + Math.random() * (max - min);
  }

  function addFloaters(emojis, howMany, extraClass) {
    for (let i = 0; i < howMany; i++) {
      let item = document.createElement("span");
      item.className = "floater " + (extraClass || "");
      item.textContent = emojis[i % emojis.length];
      item.style.left = random(0, 95) + "%";
      item.style.fontSize = random(22, 44) + "px";
      item.style.animationDuration = random(14, 26) + "s";
      item.style.animationDelay = -random(0, 26) + "s";
      art.appendChild(item);
    }
  }

  function addTwinkles(howMany) {
    for (let i = 0; i < howMany; i++) {
      let star = document.createElement("span");
      star.className = "twinkle";
      star.textContent = "\u2726";
      star.style.left = random(0, 98) + "%";
      star.style.top = random(0, 95) + "%";
      star.style.fontSize = random(10, 22) + "px";
      star.style.animationDuration = random(1, 2.5) + "s";
      star.style.animationDelay = -random(0, 2) + "s";
      art.appendChild(star);
    }
  }

  function addClouds(howMany) {
    for (let i = 0; i < howMany; i++) {
      let cloud = document.createElement("div");
      cloud.className = "cloud";
      cloud.style.top = random(5, 40) + "%";
      cloud.style.scale = random(0.5, 1.1);
      cloud.style.animationDuration = random(50, 90) + "s";
      cloud.style.animationDelay = -random(0, 90) + "s";
      art.appendChild(cloud);
    }
  }

  function addLanterns(howMany) {
    for (let i = 0; i < howMany; i++) {
      let lantern = document.createElement("div");
      lantern.className = "lantern";
      lantern.style.left = (i + 0.5) * (100 / howMany) + "%";
      lantern.style.height = random(40, 140) + "px";
      lantern.style.animationDelay = -random(0, 3) + "s";
      art.appendChild(lantern);
    }
  }

  function addMeadow(howMany) {
    let plants = ["🌷", "🌼", "🌸", "🍄", "🌿", "🌻", "🌾"];
    for (let i = 0; i < howMany; i++) {
      let plant = document.createElement("span");
      plant.className = "big-flower";
      plant.textContent = plants[Math.floor(random(0, plants.length))];
      plant.style.left = random(-2, 98) + "%";
      plant.style.fontSize = random(34, 70) + "px";
      plant.style.animationDelay = -random(0, 2.5) + "s";
      art.appendChild(plant);
    }
  }

  if (art) {
    if (inRoom("arrival"))  { addClouds(5); addFloaters(["🦋", "🍃", "🦋"], 6, "flutter"); }
    if (inRoom("clocks"))   { addFloaters(["🕰️", "⏳", "🗝️", "⏰"], 12); addTwinkles(15); }
    if (inRoom("dining"))   { addLanterns(7); addFloaters(["🫖", "🍓", "🍰", "🌸"], 10); }
    if (inRoom("library"))  { addFloaters(["📖", "📜", "✉️", "🪶"], 12); addTwinkles(20); }
    if (inRoom("ballroom")) { addFloaters(["🎵", "🎶", "🌸", "🎀"], 14); addTwinkles(30); }
    if (inRoom("garden"))   { addClouds(4); addMeadow(28); addFloaters(["🦋", "🐝", "🦋"], 9, "flutter"); }
    if (inRoom("portal"))   { addTwinkles(50); addFloaters(["🍃", "🌸", "✨"], 10); }
    if (inRoom("letter"))   { addFloaters(["🌸", "🍃", "💌", "🌼"], 12); }
  }

  // Clocks
  let clockWall = document.querySelector(".clock-wall");

  if (clockWall) {
    let oddClock = 13;

    for (let i = 0; i < 20; i++) {
      let clock = document.createElement("div");
      clock.className = "clock";
      if (i === oddClock) {
        clock.classList.add("odd");
        clock.title = "This one is different...";
      }
      clock.innerHTML =
        '<span class="hand hour"></span>' +
        '<span class="hand minute"></span>' +
        '<span class="hand second"></span>';
      clockWall.appendChild(clock);
    }

    function tick() {
      let now = new Date();
      let seconds = now.getSeconds();
      let minutes = now.getMinutes() + seconds / 60;
      let hours = (now.getHours() % 12) + minutes / 60;

      document.querySelectorAll(".clock").forEach(function (clock) {
        let h = hours, m = minutes, s = seconds;
        if (clock.classList.contains("odd")) {
          h = 12 - ((hours + 4.33) % 12);
          m = 60 - minutes;
          s = 60 - seconds;
        }
        clock.querySelector(".hour").style.transform = "rotate(" + h * 30 + "deg)";
        clock.querySelector(".minute").style.transform = "rotate(" + m * 6 + "deg)";
        clock.querySelector(".second").style.transform = "rotate(" + s * 6 + "deg)";
      });
    }

    tick();
    clearInterval(clockTimer);
    clockTimer = setInterval(tick, 1000);
  }

  // Library tasks
  let taskList = document.querySelector(".task-list");

  if (taskList) {
    let doneTasks = load("ph-tasks", []);
    let note = document.querySelector(".scroll-note");
    let boxes = taskList.querySelectorAll("input");

    let whispers = [
      "The house noticed.",
      "Somewhere, a door unlocks.",
      "The candles burn a little brighter.",
      "You hear a soft laugh down the hall.",
      "Every task is done. The house is quiet and pleased."
    ];

    function updateNote() {
      let count = taskList.querySelectorAll("input:checked").length;
      note.textContent = count === 0 ? "" : whispers[count - 1];
      save("ph-tasks", Array.from(boxes).filter(function (box) {
        return box.checked;
      }).map(function (box) {
        return box.value;
      }));
    }

    boxes.forEach(function (box) {
      if (doneTasks.indexOf(box.value) !== -1) box.checked = true;
      box.addEventListener("change", function () {
        updateNote();
        if (box.checked) playChime();
      });
    });

    updateNote();
  }

  // Garden
  let gardenBed = document.querySelector(".garden-bed");

  if (gardenBed) {
    let flowerTypes = ["🌷", "🌸", "🌼", "🌻", "🌺", "🪻"];
    let flowers = load("ph-flowers", []);
    let gardenNote = document.querySelector(".garden-note");

    function drawFlower(flower) {
      let span = document.createElement("span");
      span.className = "flower";
      span.textContent = flower.type;
      span.style.left = flower.x + "%";
      span.style.top = flower.y + "%";
      gardenBed.appendChild(span);
    }

    function updateGardenNote() {
      if (flowers.length === 0) {
        gardenNote.textContent = "Click anywhere in the soil to plant a flower. It will still be here when you return.";
      } else if (flowers.length === 1) {
        gardenNote.textContent = "You have planted 1 flower. The garden will remember it.";
      } else {
        gardenNote.textContent = "You have planted " + flowers.length + " flowers. The garden will remember them.";
      }
    }

    flowers.forEach(drawFlower);
    updateGardenNote();

    gardenBed.addEventListener("click", function (event) {
      let box = gardenBed.getBoundingClientRect();
      let flower = {
        type: flowerTypes[Math.floor(Math.random() * flowerTypes.length)],
        x: ((event.clientX - box.left) / box.width) * 100,
        y: ((event.clientY - box.top) / box.height) * 100
      };
      flowers.push(flower);
      save("ph-flowers", flowers);
      drawFlower(flower);
      updateGardenNote();
      playChime();
    });

    let clearButton = document.querySelector(".clear-garden");
    if (clearButton) {
      clearButton.addEventListener("click", function () {
        flowers = [];
        save("ph-flowers", flowers);
        gardenBed.querySelectorAll(".flower").forEach(function (f) { f.remove(); });
        updateGardenNote();
      });
    }
  }

  // Letter
  let memoryLine = document.querySelector(".memory-line");

  if (memoryLine) {
    let flowerCount = load("ph-flowers", []).length;
    let taskCount = load("ph-tasks", []).length;
    let parts = [];

    if (flowerCount > 0) {
      parts.push("the " + (flowerCount === 1 ? "flower" : flowerCount + " flowers") + " you planted in the garden");
    }
    if (taskCount > 0) {
      parts.push("the " + (taskCount === 1 ? "task" : taskCount + " tasks") + " you finished in the library");
    }

    if (parts.length > 0) {
      memoryLine.textContent = "P.S. The house will remember " + parts.join(" and ") + ".";
    }
  }
}

setupRoom();

// Music
let MUSIC_FILE = "";

let soundButton = document.querySelector(".sound-toggle");
let toneLoaded = typeof Tone !== "undefined";
let soundOn = load("ph-sound", true);
let musicStarted = false;
let musicBox;
let songPlayer;

function updateSoundButton() {
  if (!soundButton) return;
  soundButton.textContent = soundOn ? "♪ Music: on" : "♪ Music: off";
}

// Tune
let melody = [
  "E5", "G5", "C6",   "B5", "G5", "E5",
  "F5", "A5", "D6",   "C6", "A5", "F5",
  "E5", "G5", "C6",   "D6", "B5", "G5",
  "C6", null, "G5",   "E5", null, null
];
let bassNotes = ["C3", "C3", "F2", "F2", "C3", "G2", "C3", "G2"];

// Room music
let roomMusic = {
  arrival:  { speed: 96,  shift: 0,   sparse: false },
  clocks:   { speed: 110, shift: 2,   sparse: false, tick: true },
  dining:   { speed: 88,  shift: 5,   sparse: false },
  library:  { speed: 70,  shift: -3,  sparse: true },
  ballroom: { speed: 140, shift: 0,   sparse: false, waltz: true },
  garden:   { speed: 100, shift: 7,   sparse: false, birds: true },
  portal:   { speed: 120, shift: 4,   sparse: true,  birds: true },
  letter:   { speed: 80,  shift: 0,   sparse: false }
};

function currentRoom() {
  for (let name in roomMusic) {
    if (inRoom(name)) return name;
  }
  return "arrival";
}

function shiftNote(note, steps) {
  return Tone.Frequency(note).transpose(steps).toNote();
}

// Music box
function startToneMusic() {
  let transport = Tone.Transport;
  let reverb = new Tone.Freeverb({ roomSize: 0.8, wet: 0.35 }).toDestination();
  Tone.Destination.volume.value = -10;

  musicBox = new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 8,
    modulationIndex: 2,
    oscillator: { type: "sine" },
    envelope: { attack: 0.001, decay: 1.4, sustain: 0, release: 1.2 },
    modulation: { type: "square" },
    modulationEnvelope: { attack: 0.002, decay: 0.2, sustain: 0, release: 0.2 }
  }).connect(reverb);
  musicBox.volume.value = -8;

  let bass = new Tone.Synth({
    oscillator: { type: "triangle" },
    envelope: { attack: 0.05, decay: 1.5, sustain: 0.1, release: 1 }
  }).connect(reverb);
  bass.volume.value = -12;

  transport.timeSignature = 3;
  transport.bpm.value = roomMusic[currentRoom()].speed;

  let step = 0;
  new Tone.Loop(function (time) {
    let settings = roomMusic[currentRoom()];
    let note = melody[step % melody.length];
    let beat = step % 3;
    let bar = Math.floor(step / 3) % bassNotes.length;

    let skip = settings.sparse && step % 2 === 1;
    if (note && !skip) {
      musicBox.triggerAttackRelease(shiftNote(note, settings.shift), "8n", time);
    }

    if (beat === 0) {
      bass.triggerAttackRelease(shiftNote(bassNotes[bar], settings.shift), "2n", time);
    }

    if (settings.waltz && beat !== 0) {
      let root = shiftNote(bassNotes[bar], 12);
      musicBox.triggerAttackRelease([root, shiftNote(root, 4), shiftNote(root, 7)], "16n", time, 0.4);
    }

    if (settings.tick) {
      musicBox.triggerAttackRelease("C7", "64n", time, 0.15);
    }

    if (settings.birds && Math.random() < 0.3) {
      let high = ["C7", "D7", "E7", "G7"][Math.floor(Math.random() * 4)];
      musicBox.triggerAttackRelease(high, "32n", time + 0.15, 0.3);
    }

    step++;
  }, "4n").start(0);

  transport.start();
}

function changeRoomMusic() {
  if (musicStarted && toneLoaded && !MUSIC_FILE) {
    Tone.Transport.bpm.rampTo(roomMusic[currentRoom()].speed, 1);
  }
}

// Song file
function startSongFile() {
  songPlayer = new Audio(MUSIC_FILE);
  songPlayer.loop = true;
  songPlayer.volume = 0.5;
  songPlayer.currentTime = load("ph-song-time", 0);
  songPlayer.play();

  window.addEventListener("pagehide", function () {
    save("ph-song-time", songPlayer.currentTime);
  });
}

function startMusic() {
  if (musicStarted || !soundOn) return;
  if (MUSIC_FILE) {
    musicStarted = true;
    startSongFile();
  } else if (toneLoaded) {
    musicStarted = true;
    Tone.start();
    startToneMusic();
  }
}

function pauseMusic() {
  if (songPlayer) songPlayer.pause();
  if (toneLoaded && musicStarted && !MUSIC_FILE) Tone.Transport.pause();
}

function resumeMusic() {
  if (!musicStarted) return startMusic();
  if (songPlayer) songPlayer.play();
  if (toneLoaded && !MUSIC_FILE) Tone.Transport.start();
}

function playChime() {
  if (soundOn && musicBox) {
    musicBox.triggerAttackRelease(["G6", "D7"], "8n");
  }
}

if (soundButton) {
  if (!toneLoaded && !MUSIC_FILE) {
    soundButton.style.display = "none";
  }

  updateSoundButton();

  soundButton.addEventListener("click", function () {
    soundOn = !soundOn;
    save("ph-sound", soundOn);
    updateSoundButton();
    if (soundOn) {
      resumeMusic();
    } else {
      pauseMusic();
    }
  });
}

// Autoplay
function tryAutoplay() {
  if (!soundOn || musicStarted) return;
  if (MUSIC_FILE) {
    let test = new Audio(MUSIC_FILE);
    test.play().then(function () { test.pause(); startMusic(); }).catch(function () {});
  } else if (toneLoaded && Tone.context.state !== "suspended") {
    startMusic();
  }
}

tryAutoplay();

document.addEventListener("pointerdown", function () { startMusic(); }, { once: true });
document.addEventListener("keydown", function () { startMusic(); }, { once: true });
