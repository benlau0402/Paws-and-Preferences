const container = document.getElementById("swipe-container");
const currentCard = document.getElementById("current-card");
const nextCard = document.getElementById("next-card");
const likeBtn = document.getElementById("like-button");
const dislikeBtn = document.getElementById("dislike-button");
const buttonsContainer = document.getElementById("buttons");
const summary = document.getElementById("summary");
const likeCountEl = document.getElementById("like-count");
const likedCatsDiv = document.getElementById("liked-cats");
const restartBtn = document.getElementById("restart-button");

let cats = [];
let currentIndex = 0;
let likedCats = [];
let isDragging = false;
let dragOffset = { x: 0, y: 0 };
let swipeAnimation = null;
let startPos = { x: 0, y: 0 };

function generateCatUrls(n = 8) {
  const urls = [];
  for (let i = 0; i < n; i++) {
    urls.push(`https://cataas.com/cat?timestamp=${Date.now() + i}`);
  }
  return urls;
}

function loadCats() {
  cats = generateCatUrls(8);
  likedCats = [];
  currentIndex = 0;
  summary.classList.add("hidden");
  container.classList.remove("hidden");
  buttonsContainer.classList.remove("hidden");
  showCard();
}

function showCard() {
  if (currentIndex >= cats.length) {
    showSummary();
    return;
  }

  const currentCat = cats[currentIndex];
  const nextCatUrl = cats[currentIndex + 1];

  currentCard.innerHTML = `
    <img src="${currentCat}" draggable="false" loading="lazy" alt="Cute cat" />
    <div class="indicator like">❤️</div>
    <div class="indicator nope">❌</div>
  `;

  nextCard.innerHTML = nextCatUrl
    ? `<img src="${nextCatUrl}" draggable="false" loading="lazy" alt="Next cat" style="opacity:0.5; transform:scale(0.95);" />`
    : "";

  resetCardPosition();
}

function resetCardPosition() {
  currentCard.style.transform = "translateX(0px) rotate(0deg)";
  currentCard.classList.remove("animate-swipe-out-left", "animate-swipe-out-right");
  dragOffset = { x: 0, y: 0 };
  swipeAnimation = null;
}

function handleStart(x, y) {
  if (swipeAnimation) return;
  isDragging = true;
  startPos = { x, y };
}

function handleMove(x, y) {
  if (!isDragging || swipeAnimation) return;
  dragOffset = { x: x - startPos.x, y: y - startPos.y };
  const rotation = dragOffset.x / 20;
  currentCard.style.transition = "none";
  currentCard.style.transform = `translateX(${dragOffset.x}px) rotate(${rotation}deg)`;

  const like = currentCard.querySelector(".like");
  const nope = currentCard.querySelector(".nope");
  const likeOpacity = Math.min(Math.max(dragOffset.x / 100, 0), 1);
  const nopeOpacity = Math.min(Math.max(-dragOffset.x / 100, 0), 1);

  like.style.opacity = likeOpacity;
  nope.style.opacity = nopeOpacity;
}

function handleEnd() {
  if (!isDragging || swipeAnimation) return;
  isDragging = false;
  const threshold = 100;

  const like = currentCard.querySelector(".like");
  const nope = currentCard.querySelector(".nope");

  like.style.opacity = 0;
  nope.style.opacity = 0;

  if (Math.abs(dragOffset.x) > threshold) {
    const direction = dragOffset.x > 0 ? "right" : "left";
    triggerSwipe(direction);
  } else {
    currentCard.style.transition = "transform 0.3s ease-out";
    currentCard.style.transform = "translateX(0px) rotate(0deg)";
  }
}

function triggerSwipe(direction) {
  swipeAnimation = direction;
  currentCard.classList.add(
    direction === "right" ? "animate-swipe-out-right" : "animate-swipe-out-left"
  );

  if (direction === "right") likedCats.push(cats[currentIndex]);

  setTimeout(() => {
    currentIndex++;
    showCard();
  }, 400);
}

likeBtn.addEventListener("click", () => triggerSwipe("right"));
dislikeBtn.addEventListener("click", () => triggerSwipe("left"));

currentCard.addEventListener("touchstart", (e) =>
  handleStart(e.touches[0].clientX, e.touches[0].clientY)
);
currentCard.addEventListener("touchmove", (e) =>
  handleMove(e.touches[0].clientX, e.touches[0].clientY)
);
currentCard.addEventListener("touchend", handleEnd);

currentCard.addEventListener("mousedown", (e) => handleStart(e.clientX, e.clientY));
window.addEventListener("mousemove", (e) => handleMove(e.clientX, e.clientY));
window.addEventListener("mouseup", handleEnd);

function showSummary() {
  container.classList.add("hidden");
  buttonsContainer.classList.add("hidden");
  summary.classList.remove("hidden");

  likeCountEl.textContent = likedCats.length;
  likedCatsDiv.innerHTML = likedCats
    .map((url) => `<img src="${url}" alt="Liked cat" loading="lazy" />`)
    .join("");
}

restartBtn.addEventListener("click", loadCats);

loadCats();