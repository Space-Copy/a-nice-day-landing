const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const gallery = document.querySelector('.gallery-track');
const previous = document.querySelector('.gallery-prev');
const next = document.querySelector('.gallery-next');

function updateGalleryButtons() {
  previous.disabled = gallery.scrollLeft <= 2;
  next.disabled = gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 2;
}

function scrollGallery(direction) {
  const [first, second] = gallery.children;
  gallery.scrollBy({
    left: direction * (second.offsetLeft - first.offsetLeft),
    behavior: reducedMotion.matches ? 'instant' : 'smooth'
  });
}

previous.addEventListener('click', () => scrollGallery(-1));
next.addEventListener('click', () => scrollGallery(1));
gallery.addEventListener('scroll', updateGalleryButtons, { passive: true });
window.addEventListener('resize', updateGalleryButtons);
document.querySelector('.gallery-controls').hidden = false;
updateGalleryButtons();

const viewer = document.querySelector('.media-dialog');
const viewerTitle = document.querySelector('#media-title');
const viewerBody = document.querySelector('.media-dialog-body');
let openedCard;

gallery.addEventListener('click', event => {
  const card = event.target.closest('a[data-photo]');
  if (!card || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !viewer.showModal) return;

  event.preventDefault();
  openedCard = card;
  viewerTitle.textContent = card.querySelector('.gallery-caption span').textContent;

  const photo = document.createElement('img');
  photo.src = card.href;
  photo.alt = card.querySelector('img').alt;
  viewerBody.replaceChildren(photo);
  viewer.showModal();
});

viewer.addEventListener('click', event => {
  if (event.target !== viewer) return;
  const bounds = viewer.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
    viewer.close();
  }
});

viewer.addEventListener('close', () => {
  viewerBody.replaceChildren();
  openedCard?.focus();
});

const numbers = document.querySelector('.numbers-grid');
const replay = document.querySelector('.number-replay');
const counters = [...numbers.querySelectorAll('[data-count]')].map(element => ({
  element,
  start: Number(element.dataset.start ?? 0),
  end: Number(element.dataset.count)
}));
let counterFrame;

function animateNumbers() {
  if (reducedMotion.matches) return;
  cancelAnimationFrame(counterFrame);
  numbers.classList.add('is-counting');
  const started = performance.now();

  function draw(now) {
    const progress = Math.min(1, (now - started) / 1080);
    const eased = 1 - (1 - progress) ** 3;
    for (const { element, start, end } of counters) {
      element.textContent = Math.round(start + (end - start) * eased);
    }

    if (progress < 1) {
      counterFrame = requestAnimationFrame(draw);
    } else {
      numbers.classList.remove('is-counting');
    }
  }

  counterFrame = requestAnimationFrame(draw);
}

if (!reducedMotion.matches) {
  replay.hidden = false;
  replay.addEventListener('click', animateNumbers);

  if ('IntersectionObserver' in window) {
    const numbersObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      numbersObserver.disconnect();
      animateNumbers();
    }, { threshold: .22 });

    numbersObserver.observe(numbers);
  }
}
