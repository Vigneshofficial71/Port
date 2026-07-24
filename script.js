/* ==========================================================================
   VIGNESH M — PORTFOLIO v2 SCRIPT
   Three.js particle network, GSAP hero timeline, AOS scroll reveals,
   custom cursor, theme toggle, circular progress rings, nav, form
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = typeof gsap !== 'undefined';
  const hasThree = typeof THREE !== 'undefined';
  const hasAOS = typeof AOS !== 'undefined';

  /* ---------- AOS init (guarded — CDN could fail to load) ---------- */
  if (hasAOS) {
    AOS.init({ duration: 700, easing: 'ease-out-cubic', once: true, offset: 60 });
  }

  /* ---------- Boot screen ---------- */
  const bootScreen = document.getElementById('boot-screen');
  const finishBoot = () => bootScreen.classList.add('hide');
  if (prefersReduced) {
    finishBoot();
  } else {
    setTimeout(finishBoot, 3000);
  }
  bootScreen.addEventListener('click', finishBoot);

  /* ---------- Theme toggle (persisted) ---------- */
  const root = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');
  const savedTheme = localStorage.getItem('vm-theme');
  const applyTheme = (theme) => {
    root.setAttribute('data-theme', theme);
    themeIcon.className = theme === 'light' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  };
  applyTheme(savedTheme === 'light' ? 'light' : 'dark');
  themeToggle.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    applyTheme(next);
    localStorage.setItem('vm-theme', next);
  });

  /* ---------- Custom cursor ---------- */
  const cursorDot = document.querySelector('.cursor-dot');
  const cursorRing = document.querySelector('.cursor-ring');
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  if (!isTouch && cursorDot && cursorRing) {
    let ringX = 0, ringY = 0;
    window.addEventListener('mousemove', (e) => {
      cursorDot.style.left = `${e.clientX}px`;
      cursorDot.style.top = `${e.clientY}px`;
      ringX = e.clientX; ringY = e.clientY;
    }, { passive: true });
    const animateRing = () => {
      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top = `${ringY}px`;
      requestAnimationFrame(animateRing);
    };
    animateRing();
    document.querySelectorAll('a, button, .glass-card, input, textarea').forEach(el => {
      el.addEventListener('mouseenter', () => cursorRing.classList.add('hovering'));
      el.addEventListener('mouseleave', () => cursorRing.classList.remove('hovering'));
    });
  }

  /* ---------- Typing effect ---------- */
  const roles = [
    'Information Security Analyst',
    'Network Security Engineer',
    'VAPT Engineer',
    'Cloud Security',
    'Cybersecurity Researcher'
  ];
  const typedEl = document.getElementById('typed-role');
  if (typedEl) {
    let roleIndex = 0, charIndex = 0, deleting = false;
    const type = () => {
      const current = roles[roleIndex];
      if (!deleting) {
        charIndex++;
        typedEl.textContent = current.slice(0, charIndex);
        if (charIndex === current.length) { deleting = true; setTimeout(type, 1600); return; }
      } else {
        charIndex--;
        typedEl.textContent = current.slice(0, charIndex);
        if (charIndex === 0) { deleting = false; roleIndex = (roleIndex + 1) % roles.length; }
      }
      setTimeout(type, deleting ? 40 : 70);
    };
    type();
  }

  /* ---------- GSAP hero entrance timeline ---------- */
  const heroEls = ['.hero .eyebrow', '.hero-name', '.hero-role', '.hero-headline', '.hero-intro', '.hero-actions', '.hero-meta', '.hero-photo-frame'];
  if (hasGSAP && !prefersReduced) {
    gsap.set(heroEls, { opacity: 0, y: 26 });
    gsap.set('.hero-photo-frame', { opacity: 0, x: 30, y: 0 });
    const tl = gsap.timeline({ delay: prefersReduced ? 0 : 3.1 });
    tl.to('.hero .eyebrow', { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' })
      .to('.hero-name', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.35')
      .to('.hero-role', { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.4')
      .to('.hero-headline', { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.35')
      .to('.hero-intro', { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.35')
      .to('.hero-actions', { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.35')
      .to('.hero-meta', { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, '-=0.3')
      .to('.hero-photo-frame', { opacity: 1, x: 0, duration: 0.9, ease: 'power3.out' }, '-=0.9');
  } else {
    // Fallback: just show everything if GSAP failed to load or reduced motion is on
    document.querySelectorAll(heroEls.join(',')).forEach(el => { el.style.opacity = 1; });
  }

  /* ---------- Circular progress rings ---------- */
  const RING_CIRC = 2 * Math.PI * 42; // matches r=42 in the SVG
  const rings = document.querySelectorAll('.progress-ring');
  const ringObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const ring = entry.target;
        const fill = ring.querySelector('.ring-fill');
        const pct = parseInt(ring.dataset.progress, 10) / 100;
        fill.style.strokeDasharray = `${RING_CIRC}`;
        fill.style.strokeDashoffset = `${RING_CIRC * (1 - pct)}`;
        ringObserver.unobserve(ring);
      }
    });
  }, { threshold: 0.4 });
  rings.forEach(r => ringObserver.observe(r));

  /* ---------- Rail / topnav active state on scroll ---------- */
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('[data-nav]');
  const setActiveNav = (id) => {
    navLinks.forEach(link => link.classList.toggle('active-nav', link.getAttribute('href') === `#${id}`));
  };
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => { if (entry.isIntersecting) setActiveNav(entry.target.id); });
  }, { threshold: 0.5 });
  sections.forEach(sec => sectionObserver.observe(sec));

  /* ---------- Mobile menu ---------- */
  const navToggle = document.getElementById('nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  navToggle.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    navToggle.classList.toggle('active', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });
  mobileMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      navToggle.classList.remove('active');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------- Back to top ---------- */
  const backToTop = document.getElementById('back-to-top');
  window.addEventListener('scroll', () => {
    backToTop.classList.toggle('show', window.scrollY > 600);
  }, { passive: true });
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  });

  /* ---------- Footer year ---------- */
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- Contact form (client-side demo handling — no backend wired) ---------- */
  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    status.textContent = '> message queued — connect a form backend (e.g. Formspree) to make this live.';
    form.reset();
    setTimeout(() => { status.textContent = ''; }, 7000);
  });

  /* ---------- GitHub activity / visitor count placeholders ---------- */
  // These are visual placeholders only (clearly labeled in the UI) — no fabricated data is claimed as real.
  const contribGraph = document.querySelector('.contrib-graph');
  if (contribGraph) {
    for (let i = 0; i < 26 * 7; i++) {
      const cell = document.createElement('span');
      const level = Math.floor(Math.random() * 4);
      cell.style.cssText = `display:block;width:100%;aspect-ratio:1;border-radius:2px;background:rgba(34,211,238,${0.06 + level * 0.13});`;
      contribGraph.appendChild(cell);
    }
  }
  const visitorCount = document.getElementById('visitor-count');
  if (visitorCount) visitorCount.textContent = '— —';

  /* ---------- Three.js ambient particle network ---------- */
  const canvas = document.getElementById('particle-canvas');
  if (hasThree && canvas && !prefersReduced) {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 60;

    const COUNT = Math.min(220, Math.floor((window.innerWidth * window.innerHeight) / 9000));
    const positions = new Float32Array(COUNT * 3);
    const velocities = [];
    for (let i = 0; i < COUNT; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 140;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 90;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 60;
      velocities.push({
        x: (Math.random() - 0.5) * 0.03,
        y: (Math.random() - 0.5) * 0.03,
        z: (Math.random() - 0.5) * 0.03
      });
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({
      color: 0x3fe0ff, size: 0.9, transparent: true, opacity: 0.75, sizeAttenuation: true
    });
    const points = new THREE.Points(geometry, material);
    scene.add(points);

    // Connective lines between nearby particles (rebuilt occasionally, not every frame, for performance)
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.12 });
    let lineSegments = null;
    const LINK_DIST = 16;

    function rebuildLinks() {
      if (lineSegments) { scene.remove(lineSegments); lineSegments.geometry.dispose(); }
      const linePositions = [];
      const pos = geometry.attributes.position.array;
      for (let i = 0; i < COUNT; i++) {
        for (let j = i + 1; j < COUNT; j++) {
          const dx = pos[i * 3] - pos[j * 3];
          const dy = pos[i * 3 + 1] - pos[j * 3 + 1];
          const dz = pos[i * 3 + 2] - pos[j * 3 + 2];
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (dist < LINK_DIST) {
            linePositions.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
            linePositions.push(pos[j * 3], pos[j * 3 + 1], pos[j * 3 + 2]);
          }
        }
      }
      const lineGeo = new THREE.BufferGeometry();
      lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
      lineSegments = new THREE.LineSegments(lineGeo, lineMaterial);
      scene.add(lineSegments);
    }
    rebuildLinks();
    let frame = 0;

    let mouseX = 0, mouseY = 0;
    window.addEventListener('mousemove', (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    function animate() {
      frame++;
      const pos = geometry.attributes.position.array;
      for (let i = 0; i < COUNT; i++) {
        pos[i * 3] += velocities[i].x;
        pos[i * 3 + 1] += velocities[i].y;
        pos[i * 3 + 2] += velocities[i].z;
        if (Math.abs(pos[i * 3]) > 70) velocities[i].x *= -1;
        if (Math.abs(pos[i * 3 + 1]) > 45) velocities[i].y *= -1;
        if (Math.abs(pos[i * 3 + 2]) > 30) velocities[i].z *= -1;
      }
      geometry.attributes.position.needsUpdate = true;
      if (frame % 40 === 0) rebuildLinks();

      camera.position.x += (mouseX * 6 - camera.position.x) * 0.03;
      camera.position.y += (-mouseY * 4 - camera.position.y) * 0.03;
      camera.lookAt(scene.position);

      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    }
    animate();

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  } else if (canvas) {
    canvas.style.display = 'none';
  }

});
