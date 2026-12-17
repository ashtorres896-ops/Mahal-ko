const $ = (selector) => document.querySelector(selector);

const editorModal = $("#editor-modal");
const letterModal = $("#letter-modal");
const photoGrid = $("#photo-grid");
const editorPhotos = $("#editor-photos");
const heroPhoto = $("#hero-photo");
const photoPlaceholder = $("#photo-placeholder");
const audio = $("#birthday-song");
const playSongButton = $("#play-song");
const songStatus = $("#song-status");

let state = {
  photos: [],
  featured: 0,
  heading: "Happy 19th Birthday",
  eyebrow: "A little corner of the world for you",
  name: "My Beautiful Girl",
  photoPlaceholder: "your favorite memory",
  galleryKicker: "Little moments, endless love",
  memories: "Our Memories",
  cakeOverline: "Make a wish",
  cakeHeading: "One wish for every wonderful year",
  cakeInstruction: "Tap the cake to open your letter",
  letterKicker: "A note for you",
  letterTitle: "To My Beautiful Girl",
  letter: "My sweetest love,\n\nYou make ordinary moments feel beautiful, and every day with you is a gift I treasure.\n\nMay this new year bring you courage, joy, answered prayers, and every dream your heart is holding.\n\nAlways, with all my love ♡",
};

try {
  const saved = JSON.parse(localStorage.getItem("birthday-page"));
  if (saved) state = { ...state, ...saved };
} catch (_) {}

function createCandles() {
  const candles = $("#candles");
  for (let i = 0; i < 1; i += 1) {
    const candle = document.createElement("span");
    candle.className = "candle";
    candles.appendChild(candle);
  }
}

function openModal(modal) {
  modal.hidden = false;
  document.body.style.overflow = "hidden";
  const close = modal.querySelector(".modal-close");
  if (close) close.focus();
}

function closeModal(modal) {
  modal.hidden = true;
  document.body.style.overflow = "";
}

function setFeatured(index) {
  if (!state.photos[index]) return;
  state.featured = index;
  heroPhoto.src = state.photos[index];
  heroPhoto.hidden = false;
  photoPlaceholder.hidden = true;
  renderPhotos();
}

function renderPhotos() {
  photoGrid.innerHTML = "";
  for (let i = 0; i < 12; i += 1) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = `photo-card${state.photos[i] ? "" : " empty"}`;
    card.setAttribute("aria-label", state.photos[i] ? `Show memory ${i + 1}` : `Memory ${i + 1} empty`);
    if (state.photos[i]) {
      const image = document.createElement("img");
      image.src = state.photos[i];
      image.alt = `Birthday memory ${i + 1}`;
      card.appendChild(image);
      card.addEventListener("click", () => setFeatured(i));
    }
    photoGrid.appendChild(card);
  }

  editorPhotos.innerHTML = "";
  state.photos.forEach((photo, index) => {
    const wrap = document.createElement("div");
    wrap.style.position = "relative";

    const button = document.createElement("button");
    button.type = "button";
    button.className = `editor-photo${state.featured === index ? " featured" : ""}`;
    button.title = "Set as main photo";
    const image = document.createElement("img");
    image.src = photo;
    image.alt = "";
    button.appendChild(image);
    button.addEventListener("click", () => setFeatured(index));

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "×";
    remove.title = "Remove photo";
    remove.setAttribute("aria-label", "Remove photo");
    Object.assign(remove.style, {
      position: "absolute", right: "1px", top: "1px", width: "20px", height: "20px",
      border: "0", borderRadius: "50%", background: "rgba(91,42,63,.85)",
      color: "white", lineHeight: "18px", cursor: "pointer"
    });
    remove.addEventListener("click", () => {
      state.photos.splice(index, 1);
      if (state.featured >= state.photos.length) state.featured = 0;
      if (state.featured >= state.photos.length) clearHero();
      else setFeatured(state.featured);
      renderPhotos();
    });

    wrap.append(button, remove);
    editorPhotos.appendChild(wrap);
  });
}

function clearHero() {
  heroPhoto.removeAttribute("src");
  heroPhoto.hidden = true;
  photoPlaceholder.hidden = false;
}

function renderNameAndLetter() {
  $("#birthday-title").textContent = state.heading;
  $("#eyebrow").textContent = state.eyebrow;
  $("#birthday-name").textContent = state.name;
  $("#photo-placeholder-text").textContent = state.photoPlaceholder;
  $("#gallery-kicker").textContent = state.galleryKicker;
  $("#memories-title").textContent = state.memories;
  $("#cake-overline").textContent = state.cakeOverline;
  $("#cake-title").textContent = state.cakeHeading;
  $("#cake-instruction").textContent = state.cakeInstruction;
  $("#letter-kicker").textContent = state.letterKicker;
  $("#letter-title").textContent = state.letterTitle;
  $("#letter-copy").innerHTML = state.letter
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map((paragraph) => `<p${/♡/.test(paragraph) ? ' class="signature"' : ""}>${escapeHtml(paragraph).replace(/\n/g, "<br>")}</p>`)
    .join("");

  $("#heading-input").value = state.heading;
  $("#eyebrow-input").value = state.eyebrow;
  $("#name-input").value = state.name;
  $("#photo-placeholder-input").value = state.photoPlaceholder;
  $("#gallery-kicker-input").value = state.galleryKicker;
  $("#memories-input").value = state.memories;
  $("#cake-overline-input").value = state.cakeOverline;
  $("#cake-heading-input").value = state.cakeHeading;
  $("#cake-instruction-input").value = state.cakeInstruction;
  $("#letter-kicker-input").value = state.letterKicker;
  $("#letter-title-input").value = state.letterTitle;
  $("#letter-input").value = state.letter;
}

function escapeHtml(text) {
  const element = document.createElement("div");
  element.textContent = text;
  return element.innerHTML;
}

function resizeImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const image = new Image();
      image.onerror = reject;
      image.onload = () => {
        const maxSize = 1400;
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", .78));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

createCandles();
renderNameAndLetter();
renderPhotos();
if (state.photos[state.featured]) setFeatured(state.featured);
else clearHero();

$("#open-editor").addEventListener("click", () => openModal(editorModal));

document.querySelectorAll(".modal-close").forEach((button) => {
  button.addEventListener("click", () => closeModal(button.closest(".modal")));
});

document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
  backdrop.addEventListener("click", () => closeModal(backdrop.closest(".modal")));
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  [letterModal, editorModal].forEach((modal) => {
    if (!modal.hidden) closeModal(modal);
  });
});

$("#cake-button").addEventListener("click", () => openModal(letterModal));

$("#main-photo-upload").addEventListener("click", () => $("#main-photo-input").click());

$("#main-photo-input").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const photo = await resizeImage(file);
    state.photos.unshift(photo);
    state.featured = 0;
    state.photos = state.photos.slice(0, 12);
    setFeatured(0);
    renderPhotos();
  } catch (_) {}
  event.target.value = "";
});

$("#photo-input").addEventListener("change", async (event) => {
  const available = Math.max(0, 12 - state.photos.length);
  const files = [...event.target.files].slice(0, available);
  for (const file of files) {
    try {
      const photo = await resizeImage(file);
      state.photos.push(photo);
    } catch (_) {}
  }
  if (state.photos.length && state.featured >= state.photos.length) state.featured = 0;
  if (state.photos.length) setFeatured(state.featured);
  renderPhotos();
  event.target.value = "";
});

$("#song-input").addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;
  if (audio.src) URL.revokeObjectURL(audio.src);
  audio.src = URL.createObjectURL(file);
  audio.hidden = false;
  playSongButton.hidden = false;
  songStatus.textContent = file.name;
  $("#song-file-name").textContent = file.name;
});

playSongButton.addEventListener("click", () => {
  if (audio.paused) {
    audio.play();
    playSongButton.innerHTML = "<span>Ⅱ</span> Pause song";
  } else {
    audio.pause();
    playSongButton.innerHTML = "<span>♪</span> Play your song";
  }
});

audio.addEventListener("ended", () => {
  playSongButton.innerHTML = "<span>♪</span> Play your song";
});

$("#save-page").addEventListener("click", () => {
  state.heading = $("#heading-input").value;
  state.eyebrow = $("#eyebrow-input").value;
  state.name = $("#name-input").value;
  state.photoPlaceholder = $("#photo-placeholder-input").value;
  state.galleryKicker = $("#gallery-kicker-input").value;
  state.memories = $("#memories-input").value;
  state.cakeOverline = $("#cake-overline-input").value;
  state.cakeHeading = $("#cake-heading-input").value;
  state.cakeInstruction = $("#cake-instruction-input").value;
  state.letterKicker = $("#letter-kicker-input").value;
  state.letterTitle = $("#letter-title-input").value;
  state.letter = $("#letter-input").value;
  try {
    localStorage.setItem("birthday-page", JSON.stringify(state));
  } catch (_) {
    alert("The photos are too large to save in this browser. Try fewer or smaller photos.");
  }

  renderNameAndLetter();
  closeModal(editorModal);
});
