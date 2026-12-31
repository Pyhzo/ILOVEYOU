(() => {
  'use strict';

  const root = document.documentElement;
  const giftGate = document.getElementById('giftGate');
  const giftStage = document.getElementById('giftStage');
  const openGiftButton = document.getElementById('openGiftButton');
  const giftPaper = document.getElementById('giftPaper');
  const continueButton = document.getElementById('continueButton');
  const opening = document.getElementById('openingSequence');
  const canvas = document.getElementById('binaryHeartCanvas');
  const openingCopy = document.getElementById('openingCopy');
  const openingScrollHint = document.getElementById('openingScrollHint');
  const openingWave = document.getElementById('openingWave');
  const celebrateButton = document.getElementById('celebrateButton');
  const celebrateMessage = document.getElementById('celebrateMessage');
  const lightbox = document.getElementById('photoLightbox');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let giftHasOpened = false;

  // Keep the visitor on the gift cover until they deliberately open it.
  function openGift() {
    if (giftHasOpened || !giftGate || !openGiftButton) return;
    giftHasOpened = true;
    openGiftButton.setAttribute('aria-expanded', 'true');
    openGiftButton.setAttribute('aria-label', 'Your gift is open');
    giftPaper?.setAttribute('aria-hidden', 'false');
    giftGate.classList.add('gift-open');
    root.classList.remove('gift-locked');

    // Let the lid and paper animation complete before moving focus.
    window.setTimeout(() => {
      giftGate.classList.add('gift-opened');
      giftPaper?.focus({ preventScroll: true });
    }, reducedMotion ? 0 : 1450);
  }

  openGiftButton?.addEventListener('click', openGift);

  continueButton?.addEventListener('click', () => {
    if (!giftHasOpened) return;
    opening?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  });

  // Draw an upward stream of binary digits which gathers into a heart.
  function setupBinaryHeart() {
    if (!opening || !canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let ratio = 1;
    let particles = [];
    let progress = 0;
    let rafQueued = false;

    const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
    const smooth = (a, b, v) => {
      const t = clamp((v - a) / (b - a));
      return t * t * (3 - 2 * t);
    };
    const mix = (a, b, t) => a + (b - a) * t;

    function createParticles() {
      const mobile = width < 650;
      const count = mobile ? 350 : 690;
      const scale = Math.min(width * .235, height * .255);
      const cx = width * .5;
      const cy = height * .405;
      particles = [];

      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const radius = Math.sqrt(Math.random());
        const s = Math.sin(angle);
        const x = s * s * s;
        const rawY = 13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle);
        const y = (rawY + 6) / 11;
        particles.push({
          x: Math.random() * width,
          y: height * (1.03 + Math.random() * 1.05),
          tx: cx + x * radius * scale * 1.12,
          ty: cy - y * radius * scale * .95,
          stagger: Math.random(),
          digit: Math.random() > .5 ? '1' : '0',
          size: 8 + Math.random() * (mobile ? 2 : 4),
          trail: Math.random() > .43
        });
      }
    }

    function drawHeartOutline(amount) {
      const glow = smooth(.48, .76, amount);
      if (!glow) return;
      const scale = Math.min(width * .235, height * .255);
      const cx = width * .5;
      const cy = height * .405;
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= 220; i += 1) {
        const a = i / 220 * Math.PI * 2;
        const s = Math.sin(a);
        const x = s * s * s;
        const rawY = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
        const y = (rawY + 6) / 11;
        const px = cx + x * scale * 1.12;
        const py = cy - y * scale * .95;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.lineWidth = 1.3 + glow * 1.8;
      ctx.strokeStyle = `rgba(245,75,103,${.12 + glow * .58})`;
      ctx.shadowColor = `rgba(255,70,112,${glow * .65})`;
      ctx.shadowBlur = 7 + glow * 30;
      ctx.stroke();
      ctx.restore();
    }

    function render() {
      if (!width || !height) return;
      const amount = reducedMotion ? 1 : progress;
      const background = smooth(.63, .98, amount);
      ctx.globalAlpha = 1;
      ctx.fillStyle = `rgb(${Math.round(mix(3,255,background))},${Math.round(mix(4,245,background))},${Math.round(mix(8,246,background))})`;
      ctx.fillRect(0, 0, width, height);

      const rain = smooth(.015,.075,amount) * (1 - smooth(.34,.59,amount));
      if (rain > .001) {
        const mobile = width < 650;
        const gap = mobile ? 31 : 34;
        const cols = Math.ceil(width / gap);
        const rows = mobile ? 13 : 17;
        ctx.save();
        ctx.font = mobile ? '9px ui-monospace,monospace' : '10px ui-monospace,monospace';
        ctx.textAlign = 'center';
        for (let col = 0; col < cols; col += 1) {
          const offset = col * 53 % 121;
          for (let row = 0; row < rows; row += 1) {
            const travel = (row * 36 + offset + amount * height * 3.2) % (height + 110);
            const y = height + 65 - travel;
            if (y < -12 || y > height + 12) continue;
            const alpha = rain * (.12 + row % 5 * .035) * (.65 + .35 * Math.sin((row + col) * 1.7));
            ctx.fillStyle = `rgba(166,190,203,${alpha})`;
            ctx.fillText((row + col) % 3 === 0 ? '1' : '0', col * gap + 8, y);
          }
        }
        ctx.restore();
      }

      const formation = smooth(.11,.69,amount);
      const colorIn = smooth(.39,.75,amount);
      ctx.save();
      ctx.textAlign = 'center';
      for (const p of particles) {
        const local = smooth(.12 + p.stagger * .16,.62 + p.stagger * .10,amount);
        const x = mix(p.x,p.tx,local);
        const y = mix(p.y,p.ty,local);
        if (y < -20 || y > height + 28) continue;
        const alpha = (.05 + formation * .84) * (1 - smooth(.94,1.04,amount) * .2);
        const r = Math.round(mix(177,246,colorIn));
        const g = Math.round(mix(199,74,colorIn));
        const b = Math.round(mix(211,105,colorIn));
        ctx.font = `${p.size}px ui-monospace,monospace`;
        ctx.shadowColor = colorIn > .25 ? `rgba(245,65,100,${colorIn * .5})` : 'transparent';
        ctx.shadowBlur = colorIn > .25 ? 3 + colorIn * 9 : 0;
        if (p.trail && formation < .8 && local > .12) {
          ctx.fillStyle = `rgba(172,197,207,${alpha * .12})`;
          ctx.fillText(p.digit,x,y + 12);
        }
        ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
        ctx.fillText(p.digit,x,y);
      }
      ctx.restore();
      drawHeartOutline(amount);

      const sparkle = smooth(.58,.78,amount) * (1 - smooth(.96,1.02,amount) * .25);
      if (sparkle > .01) {
        const scale = Math.min(width * .235,height * .255);
        const cx = width * .5;
        const cy = height * .405;
        ctx.save();
        for (let i = 0; i < 22; i += 1) {
          const a = i / 22 * Math.PI * 2;
          const radius = scale * (1.12 + .16 * Math.sin(i * 2.8));
          const x = cx + Math.cos(a) * radius * 1.22;
          const y = cy + Math.sin(a) * radius * .93;
          const twinkle = .35 + .65 * Math.abs(Math.sin(amount * 38 + i * 1.9));
          ctx.beginPath();
          ctx.arc(x,y,1 + (i % 3) * .45,0,Math.PI * 2);
          ctx.fillStyle = `rgba(255,151,169,${sparkle * twinkle * .75})`;
          ctx.shadowColor = 'rgba(255,120,151,.8)';
          ctx.shadowBlur = 9;
          ctx.fill();
        }
        ctx.restore();
      }

      const copyAlpha = smooth(.80,.975,amount);
      if (openingCopy) {
        openingCopy.style.opacity = String(copyAlpha);
        openingCopy.style.transform = `translate3d(0,${(1 - copyAlpha) * 22}px,0)`;
        openingCopy.classList.toggle('is-light',amount > .9);
      }
      if (openingScrollHint) openingScrollHint.style.opacity = String(smooth(.01,.065,amount) * (1 - smooth(.64,.78,amount)));
      if (openingWave) openingWave.style.opacity = String(smooth(.88,.99,amount));
    }

    function resize() {
      width = Math.max(1,window.innerWidth);
      height = Math.max(1,window.innerHeight);
      ratio = Math.min(window.devicePixelRatio || 1,1.5);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(ratio,0,0,ratio,0,0);
      createParticles();
      render();
    }

    function updateScroll() {
      if (rafQueued) return;
      rafQueued = true;
      window.requestAnimationFrame(() => {
        rafQueued = false;
        if (reducedMotion) progress = 1;
        else {
          const distance = Math.max(1,opening.offsetHeight - window.innerHeight);
          const travelled = Math.max(0,-opening.getBoundingClientRect().top);
          progress = clamp(travelled / distance);
        }
        render();
      });
    }

    window.addEventListener('scroll',updateScroll,{passive:true});
    window.addEventListener('resize',() => { resize(); updateScroll(); });
    resize();
    updateScroll();
  }

  // Soft chapter reveals and slow movement on the framed memories.
  function setupReveals() {
    const revealItems = document.querySelectorAll('.reveal,.photo-reveal');
    if (!('IntersectionObserver' in window) || reducedMotion) {
      revealItems.forEach(el => el.classList.add('is-visible'));
      return;
    }
    // Enable scroll reveal only after the script is known to be running.
    // Without JavaScript, all content and photos remain visible by default.
    document.documentElement.classList.add('js-motion-ready');
    const observer = new IntersectionObserver((entries,obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },{threshold:.13,rootMargin:'0px 0px -35px 0px'});
    revealItems.forEach(el => observer.observe(el));
  }

  // Tap a memory to view the supplied full-resolution image.
  function setupPhotoViewer() {
    if (!lightbox || !lightboxImage) return;
    document.querySelectorAll('.memory-image').forEach(button => {
      button.addEventListener('click',() => {
        const src = button.dataset.full;
        const img = button.querySelector('img');
        if (!src || !img) return;
        lightboxImage.src = src;
        lightboxImage.alt = img.alt;
        if (lightboxCaption) lightboxCaption.textContent = button.dataset.caption || '';
        if (typeof lightbox.showModal === 'function') lightbox.showModal();
      });
    });
    lightboxClose?.addEventListener('click',() => lightbox.close());
    lightbox?.addEventListener('click',event => {
      if (event.target === lightbox) lightbox.close();
    });
    lightbox?.addEventListener('close',() => { lightboxImage.src = ''; });
  }

  // A small celebration at the end, using complete heart shapes.
  function celebrate() {
    if (celebrateButton) {
      celebrateButton.disabled = true;
      celebrateButton.innerHTML = 'A little moment, just for us <span aria-hidden="true">♥</span>';
      window.setTimeout(() => { celebrateButton.disabled = false; },1500);
    }
    if (celebrateMessage) celebrateMessage.textContent = "Here's to us, and to all the little tomorrows ahead.";
    if (reducedMotion) return;
    const colors = ['#ff7f91','#ffb0c5','#b9a8f5','#fff0d8','#f36c76'];
    for (let i = 0; i < 34; i += 1) {
      const heart = document.createElement('span');
      heart.className = 'confetti-heart';
      heart.textContent = '♥';
      heart.style.left = `${Math.random() * 100}vw`;
      heart.style.fontSize = `${9 + Math.random() * 16}px`;
      heart.style.color = colors[i % colors.length];
      heart.style.setProperty('--fall-time',`${2.4 + Math.random() * 2.2}s`);
      heart.style.setProperty('--drift',`${-100 + Math.random() * 200}px`);
      heart.style.setProperty('--spin',`${-360 + Math.random() * 720}deg`);
      document.body.appendChild(heart);
      window.setTimeout(() => heart.remove(),5000);
    }
  }

  celebrateButton?.addEventListener('click',celebrate);
  setupBinaryHeart();
  setupReveals();
  setupPhotoViewer();
})();
