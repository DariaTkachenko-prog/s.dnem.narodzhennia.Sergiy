(function () {
  const congrats = document.querySelector('.congrats-wrapper');
  const bgMusic = document.getElementById('bg-music');
  const openSound = document.getElementById('open-sound');
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');
  const congratsImage = document.getElementById('congrats-image');
  const mainTitle = document.getElementById('main-title');
  const modal = document.getElementById('image-modal');
  const modalClose = document.getElementById('image-modal-close');
  const startScreen = document.getElementById('start-screen');
  const smiley = document.getElementById('smiley');
  let started = false;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  const blinkDots = [];
  let blinkRunning = false;
  let blinkStartTime = 0;
  const BLINK_DURATION = 8400;
  const BLINK_COLORS = [
    '255,255,255',
    '255,235,150',
    '255,215,0'
  ];

  function createBlinkDots() {
    blinkDots.length = 0;
    const total = Math.max(60, Math.floor(window.innerWidth / 18));
    for (let i = 0; i < total; i += 1) {
      blinkDots.push({
        x: rand(20, canvas.width - 20),
        y: rand(20, canvas.height - 20),
        r: rand(2.2, 5.8),
        glow: rand(28, 58),
        phase: rand(0, Math.PI * 2),
        speed: rand(0.0025, 0.006),
        driftX: rand(-0.18, 0.18),
        driftY: rand(-0.12, 0.12),
        color: BLINK_COLORS[Math.floor(rand(0, BLINK_COLORS.length))]
      });
    }
  }

  function animateBlinking(ts) {
    if (!blinkRunning) return;
    if (!blinkStartTime) blinkStartTime = ts;

    const elapsed = ts - blinkStartTime;
    const progress = Math.min(elapsed / BLINK_DURATION, 1);
    const fadeOut = 1 - progress;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    blinkDots.forEach((dot) => {
      dot.x += dot.driftX;
      dot.y += dot.driftY;

      if (dot.x < -20) dot.x = canvas.width + 20;
      if (dot.x > canvas.width + 20) dot.x = -20;
      if (dot.y < -20) dot.y = canvas.height + 20;
      if (dot.y > canvas.height + 20) dot.y = -20;

      const pulse = (Math.sin(ts * dot.speed + dot.phase) + 1) / 2;
      const alpha = (0.34 + pulse * 0.96) * fadeOut;
      const glow = dot.glow * (0.72 + pulse * 1.15);

      ctx.beginPath();
      ctx.fillStyle = `rgba(${dot.color}, ${alpha})`;
      ctx.shadowBlur = glow;
      ctx.shadowColor = `rgba(${dot.color}, ${Math.min(alpha + 0.15, 1)})`;
      ctx.arc(dot.x, dot.y, dot.r + pulse * 1.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = `rgba(${dot.color}, ${alpha * 0.8})`;
      ctx.lineWidth = 1.5;
      ctx.moveTo(dot.x - 10, dot.y);
      ctx.lineTo(dot.x + 10, dot.y);
      ctx.moveTo(dot.x, dot.y - 10);
      ctx.lineTo(dot.x, dot.y + 10);
      ctx.stroke();
    });

    if (progress < 1) {
      requestAnimationFrame(animateBlinking);
    } else {
      blinkRunning = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function revealCongrats() {
    congrats.classList.remove('hidden');
    congrats.classList.add('show-dissolve', 'intro-active');

    setTimeout(() => {
      congrats.classList.add('layout-final');
      if (mainTitle) {
        mainTitle.classList.remove('hidden-title');
        mainTitle.classList.add('show-title');
      }
      const lines = document.querySelectorAll('.congrats-text .line');
      lines.forEach((line, i) => {
        setTimeout(() => line.classList.add('visible'), i * 180);
      });
    }, 3000);
  }

  function playMainAudio() {
    if (!bgMusic) return;
    bgMusic.loop = true;
    bgMusic.volume = 1;
    bgMusic.muted = false;
    bgMusic.currentTime = 0;
    const playPromise = bgMusic.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
  }

  function playOpenSound() {
    if (!openSound) return;
    openSound.currentTime = 0;
    const playPromise = openSound.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
  }

  function hideStartScreen() {
    if (!startScreen) return;
    startScreen.classList.add('start-screen-hide');
    setTimeout(() => {
      startScreen.style.display = 'none';
    }, 500);
  }

  function startExperience() {
    if (started) return;
    started = true;

    hideStartScreen();
    playOpenSound();
    playMainAudio();

    createBlinkDots();
    blinkStartTime = 0;
    blinkRunning = true;
    requestAnimationFrame(animateBlinking);

    setTimeout(() => {
      revealCongrats();
    }, 250);
  }

  function openImageModal() {
    if (!modal) return;
    modal.classList.remove('hidden');
    modal.classList.add('show');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  }

  function closeImageModal() {
    if (!modal) return;
    modal.classList.remove('show');
    modal.classList.add('hidden');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  if (smiley) {
    smiley.addEventListener('click', startExperience, { once: true });
    smiley.addEventListener('touchstart', startExperience, { once: true, passive: true });
  }

  if (smiley) {
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (!isTouch) {
      const maxTilt = 6;
      function onMove(e) {
        const rect = smiley.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const tiltX = (0.5 - y) * maxTilt;
        const tiltY = (x - 0.5) * maxTilt;
        smiley.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.03)`;
      }
      function reset() {
        smiley.style.transform = '';
      }
      smiley.addEventListener('mousemove', onMove);
      smiley.addEventListener('mouseleave', reset);
    }
  }

  if (congratsImage) {
    congratsImage.addEventListener('click', openImageModal);
    congratsImage.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openImageModal();
      }
    });
    congratsImage.setAttribute('tabindex', '0');
    congratsImage.setAttribute('role', 'button');
  }

  if (modalClose) {
    modalClose.addEventListener('click', closeImageModal);
  }

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeImageModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('show')) {
      closeImageModal();
    }
  });
})();
