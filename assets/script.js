(function () {
  const carousel = document.getElementById("reviewsCarousel");
  if (!carousel) return;

  const cards = Array.from(carousel.querySelectorAll(".review-card"));
  const dotsContainer = document.getElementById("reviewsDots");
  const prevBtn = document.getElementById("reviewsPrev");
  const nextBtn = document.getElementById("reviewsNext");

  let index = 0;
  let timer = null;
  const interval = 6000;

  const dots = cards.map((_, i) => {
    const dot = document.createElement("button");
    dot.className = "reviews__dot";
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", `Show review ${i + 1}`);
    dot.addEventListener("click", () => {
      setActive(i);
      restart();
    });
    dotsContainer.appendChild(dot);
    return dot;
  });

  function setActive(i) {
    index = (i + cards.length) % cards.length;
    cards.forEach((card, idx) => card.classList.toggle("is-active", idx === index));
    dots.forEach((dot, idx) => dot.classList.toggle("is-active", idx === index));
  }

  function next() { setActive(index + 1); }
  function prev() { setActive(index - 1); }
  function restart() {
    clearInterval(timer);
    timer = setInterval(next, interval);
  }

  nextBtn.addEventListener("click", () => { next(); restart(); });
  prevBtn.addEventListener("click", () => { prev(); restart(); });

  setActive(0);
  timer = setInterval(next, interval);

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
