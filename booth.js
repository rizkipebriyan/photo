
const video = document.getElementById("video");
const canvas = document.getElementById("resultCanvas");
const ctx = canvas.getContext("2d");

const startBtn = document.getElementById("startBtn");
const captureBtn = document.getElementById("captureBtn");
const downloadBtn = document.getElementById("downloadBtn");
const resetBtn = document.getElementById("resetBtn");

const filterInput = document.getElementById("filter");
const frameInput = document.getElementById("frame");
const stickerInput = document.getElementById("sticker");
const layoutInput = document.getElementById("layout");
const captionInput = document.getElementById("caption");

const countdown = document.getElementById("countdown");
const counter = document.getElementById("counter");
const placeholder = document.getElementById("placeholder");
const empty = document.getElementById("empty");
const flash = document.getElementById("flash");
const toast = document.getElementById("toast");

let stream = null;
let photos = [];
let busy = false;

const filters = {
  natural: "none",
  vintage: "sepia(0.45) contrast(1.12) saturate(.85)",
  pink: "sepia(.12) saturate(1.3) hue-rotate(310deg) brightness(1.06)",
  dreamy: "brightness(1.13) saturate(1.15) contrast(.88)",
  bw: "grayscale(1) contrast(1.12)",
  warm: "sepia(.22) saturate(1.35) brightness(1.05)"
};

const frameColors = {
  white: "#fffdfd",
  pink: "#ffe2ed",
  lavender: "#e9e1ff",
  peach: "#ffebdc"
};

const stickers = {
  bow: "🎀",
  heart: "♡ ♥ ♡",
  flower: "🌷 ✿ 🌷",
  star: "✧ ★ ✧",
  bunny: "🐰",
  none: ""
};

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2300);
}

async function openCamera() {
  try {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error("Kamera membutuhkan HTTPS atau localhost.");
    }

    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }

    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: "user",
        width: { ideal: 1280 },
        height: { ideal: 720 }
      }
    });

    video.srcObject = stream;
await video.play();

// Terapkan filter yang sedang dipilih
video.style.filter = filters[filterInput.value] || "none";

    video.style.display = "block";
    placeholder.style.display = "none";
    startBtn.textContent = "Camera Ready ✓";
    captureBtn.disabled = false;

    showToast("Camera is ready! ♡");

  } catch (error) {
    showToast("Tidak bisa membuka kamera. Periksa izin kamera.");
    console.error(error);
  }
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runCountdown() {
  for (let i = 3; i >= 1; i--) {
    countdown.textContent = i;
    countdown.animate(
      [
        { transform: "scale(1.7)", opacity: 0 },
        { transform: "scale(1)", opacity: 1 }
      ],
      { duration: 450 }
    );
    await wait(1000);
  }

  countdown.textContent = "♡";
  await wait(350);
  countdown.textContent = "";
}

function doFlash() {
  flash.classList.remove("active");
  void flash.offsetWidth;
  flash.classList.add("active");
}

function getCrop(videoElement, targetWidth, targetHeight) {
  const ratio = videoElement.videoWidth / videoElement.videoHeight;
  const targetRatio = targetWidth / targetHeight;

  let sx = 0, sy = 0;
  let sw = videoElement.videoWidth;
  let sh = videoElement.videoHeight;

  if (ratio > targetRatio) {
    sw = sh * targetRatio;
    sx = (videoElement.videoWidth - sw) / 2;
  } else {
    sh = sw / targetRatio;
    sy = (videoElement.videoHeight - sh) / 2;
  }

  return { sx, sy, sw, sh };
}

function capturePhoto() {
  const temp = document.createElement("canvas");
  temp.width = 660;
  temp.height = 440;

  const tctx = temp.getContext("2d");
  const crop = getCrop(video, temp.width, temp.height);

  tctx.save();
  tctx.translate(temp.width, 0);
  tctx.scale(-1, 1);
  tctx.filter = filters[filterInput.value];

  tctx.drawImage(
    video,
    crop.sx, crop.sy, crop.sw, crop.sh,
    0, 0, temp.width, temp.height
  );

  tctx.restore();
  photos.push(temp.toDataURL("image/jpeg", .94));

  counter.textContent = `${photos.length} / ${layoutInput.value}`;
  doFlash();
}

async function takePhotos() {
  if (busy || !stream) return;

  busy = true;
  captureBtn.disabled = true;
  startBtn.disabled = true;

  photos = [];

  const total = Number(layoutInput.value);

  for (let i = 0; i < total; i++) {
    showToast(`Get ready for photo ${i + 1}!`);
    await runCountdown();
    capturePhoto();
    await wait(700);
  }

  renderStrip();

  captureBtn.disabled = false;
  startBtn.disabled = false;
  busy = false;

  showToast("Your cute photo strip is ready! 🎀");
}

function renderStrip() {
  const total = Number(layoutInput.value);
  const imageWidth = 660;
  const imageHeight = 440;
  const margin = 30;
  const gap = 20;
  const headerHeight = 110;
  const footerHeight = 130;

  const photoHeight = imageHeight;
  const canvasHeight =
    headerHeight + (total * photoHeight) +
    ((total - 1) * gap) + footerHeight;

  canvas.width = 720;
  canvas.height = canvasHeight;

  const frame = frameColors[frameInput.value];
  const isDark = false;

  ctx.fillStyle = frame;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Decorative top area
  ctx.textAlign = "center";
  ctx.fillStyle = "#ba7895";
  ctx.font = "bold 32px Arial";
  ctx.fillText("YANN STUDIO", 360, 42);

  ctx.font = "23px Arial";
  ctx.fillText(stickers[stickerInput.value], 360, 82);

  let loaded = 0;

  photos.forEach((src, index) => {
    const img = new Image();

    img.onload = () => {
      const y = headerHeight + index * (photoHeight + gap);

      // Soft shadow
      ctx.shadowColor = "#a66c851f";
      ctx.shadowBlur = 10;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(margin - 3, y - 3, imageWidth + 6, imageHeight + 6);
      ctx.shadowBlur = 0;

      ctx.drawImage(
        img,
        margin, y,
        imageWidth, imageHeight
      );

      loaded++;

      if (loaded === photos.length) {
        drawFooter();
      }
    };

    img.src = src;
  });

  function drawFooter() {
    ctx.textAlign = "center";
    ctx.fillStyle = "#b77b95";
    ctx.font = "23px Arial";

    ctx.fillText(
      captionInput.value.trim() || "A LITTLE MOMENT TO REMEMBER",
      360,
      canvas.height - 67
    );

    ctx.font = "19px Arial";
    ctx.fillText("♡  ✧  ୨୧  ✧  ♡", 360, canvas.height - 30);

    canvas.style.display = "block";
    empty.style.display = "none";
    downloadBtn.disabled = false;
  }
}

function resetPhotos() {
  if (busy) return;

  photos = [];
  counter.textContent = `0 / ${layoutInput.value}`;

  canvas.style.display = "none";
  empty.style.display = "block";
  downloadBtn.disabled = true;

  showToast("Ready for another cute moment! ♡");
}

function downloadPhoto() {
  if (!photos.length) return;

  const link = document.createElement("a");
  link.download = "blush-studio-photo.png";
  link.href = canvas.toDataURL("image/png");
  link.click();

  showToast("Your photo strip has been saved! 🎀");
}

function updateStrip() {
  if (photos.length === Number(layoutInput.value)) {
    renderStrip();
  }
}

startBtn.addEventListener("click", openCamera);
captureBtn.addEventListener("click", takePhotos);
downloadBtn.addEventListener("click", downloadPhoto);
resetBtn.addEventListener("click", resetPhotos);

filterInput.addEventListener("change", () => {
  const selectedFilter = filters[filterInput.value];

  // Mengubah efek pada tampilan kamera
  video.style.filter = selectedFilter;

  // Memperbarui hasil foto
  updateStrip();
});

frameInput.addEventListener("change", updateStrip);
stickerInput.addEventListener("change", updateStrip);
captionInput.addEventListener("input", updateStrip);

layoutInput.addEventListener("change", () => {
  resetPhotos();
  counter.textContent = `0 / ${layoutInput.value}`;
});

window.addEventListener("beforeunload", () => {
  if (stream) {
    stream.getTracks().forEach(track => track.stop());
  }
});


