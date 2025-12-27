// ...existing code...
document.addEventListener('DOMContentLoaded', () => {
  /* Mobile menu toggle */
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('open');
      navLinks.classList.toggle('open');
    });
  }

  /* Video play/pause overlay */
  const mainVideo = document.getElementById('mainVideo');
  const playOverlay = document.getElementById('playBtnOverlay');
  if (mainVideo && playOverlay) {
    const updateOverlay = () => {
      playOverlay.style.display = mainVideo.paused ? 'flex' : 'none';
    };
    playOverlay.addEventListener('click', () => {
      if (mainVideo.paused) mainVideo.play().catch(()=>{});
      else mainVideo.pause();
      updateOverlay();
    });
    mainVideo.addEventListener('play', updateOverlay);
    mainVideo.addEventListener('pause', updateOverlay);
    updateOverlay();
  }

  /* Contact form success modal */
  const contactForm = document.getElementById('contactForm');
  const successModal = document.getElementById('successModal');
  if (contactForm && successModal) {
    const showModal = () => {
      successModal.style.display = 'block';
      clearTimeout(successModal._hideTimer);
      successModal._hideTimer = setTimeout(hideModal, 4000);
    };
    const hideModal = () => {
      successModal.style.display = 'none';
      clearTimeout(successModal._hideTimer);
    };
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      contactForm.reset();
      showModal();
    });
    const closeBtn = successModal.querySelector('.close-btn');
    if (closeBtn) closeBtn.addEventListener('click', hideModal);
    window.addEventListener('click', (ev) => { if (ev.target === successModal) hideModal(); });
    window.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') hideModal(); });
  }

  /* Testimonials slider/carousel (populate if empty and implement functionality) */
  const testimonialsSection = document.querySelector('.testimonials');
  if (!testimonialsSection) return;

  const container = testimonialsSection.querySelector('.container') || testimonialsSection;
  let sliderContainer = testimonialsSection.querySelector('.slider-container');
  if (!sliderContainer) {
    sliderContainer = document.createElement('div');
    sliderContainer.className = 'slider-container';
    container.appendChild(sliderContainer);
  }

  // If no slides exist, create default slides to match design
  let slides = Array.from(sliderContainer.querySelectorAll('.slide'));
  if (!slides.length) {
    const slidesData = [
      {
        brandHtml: '<i class="fa-brands fa-ibm fa-3x" aria-hidden="true"></i>',
        text: 'Most calendars are designed for teams. Slate is designed for freelancers who want a simple way to plan their schedule.',
        avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
        name: 'John Doe',
        role: 'Ui designer'
      },
      {
        brandHtml: '<i class="fa-brands fa-ibm fa-3x" aria-hidden="true"></i>',
        text: 'Figma Land helped us organize our design system efficiently. It\'s an indispensable tool for our daily workflow.',
        avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
        name: 'Jane Smith',
        role: 'Product Designer'
      }
    ];

    slidesData.forEach((d, i) => {
      const slide = document.createElement('div');
      slide.className = 'slide';
      if (i === 0) slide.classList.add('active');
      slide.innerHTML = `
        <div class="brand" aria-hidden="true">${d.brandHtml}</div>
        <p class="testimonial-text">${d.text}</p>
        <div class="user-info">
          <img class="user-avatar" src="${d.avatar}" alt="">
          <div class="details">
            <strong class="user-name">${d.name}</strong>
            <div class="user-role">${d.role}</div>
          </div>
        </div>
      `;
      sliderContainer.appendChild(slide);
    });
    slides = Array.from(sliderContainer.querySelectorAll('.slide'));
  }

  // ensure controls exist
  let controlsWrap = testimonialsSection.querySelector('.slider-controls');
  if (!controlsWrap) {
    controlsWrap = document.createElement('div');
    controlsWrap.className = 'slider-controls';
    container.appendChild(controlsWrap);
  }
  let prevBtn = controlsWrap.querySelector('#prevSlide');
  let nextBtn = controlsWrap.querySelector('#nextSlide');
  if (!prevBtn) {
    prevBtn = document.createElement('button');
    prevBtn.id = 'prevSlide';
    prevBtn.type = 'button';
    prevBtn.className = 'control prev';
    prevBtn.setAttribute('aria-label', 'Previous testimonial');
    prevBtn.innerHTML = '<i class="fa-solid fa-angle-left"></i>';
    controlsWrap.appendChild(prevBtn);
  }
  if (!nextBtn) {
    nextBtn = document.createElement('button');
    nextBtn.id = 'nextSlide';
    nextBtn.type = 'button';
    nextBtn.className = 'control next';
    nextBtn.setAttribute('aria-label', 'Next testimonial');
    nextBtn.innerHTML = '<i class="fa-solid fa-angle-right"></i>';
    controlsWrap.appendChild(nextBtn);
  }

  // dots
  let dotsWrapper = testimonialsSection.querySelector('.slider-dots');
  if (!dotsWrapper) {
    dotsWrapper = document.createElement('div');
    dotsWrapper.className = 'slider-dots';
    container.appendChild(dotsWrapper);
  } else {
    dotsWrapper.innerHTML = '';
  }

  // accessibility & setup
  slides.forEach((s, i) => {
    s.setAttribute('role', 'group');
    s.setAttribute('aria-roledescription', 'slide');
    s.setAttribute('aria-label', `Testimonial ${i + 1} of ${slides.length}`);
    s.setAttribute('aria-hidden', s.classList.contains('active') ? 'false' : 'true');
    s.style.display = s.classList.contains('active') ? '' : 'none';
  });

  let currentIndex = slides.findIndex(s => s.classList.contains('active'));
  if (currentIndex < 0) currentIndex = 0;
  const AUTO_INTERVAL = 5000;
  let autoTimer = null;

  const dots = slides.map((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'slider-dot';
    dot.dataset.index = i;
    dot.setAttribute('aria-label', `Show testimonial ${i + 1}`);
    // inline fallback styles
    dot.style.width = '10px';
    dot.style.height = '10px';
    dot.style.borderRadius = '50%';
    dot.style.margin = '0 6px';
    dot.style.padding = '0';
    dot.style.border = 'none';
    dot.style.cursor = 'pointer';
    dot.style.outline = 'none';
    dot.style.background = '#1E90FF'; // inactive blue
    dot.addEventListener('click', () => { goToSlide(i); resetAuto(); });
    dot.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); dot.click(); } });
    dotsWrapper.appendChild(dot);
    return dot;
  });

  function updateDots() {
    dots.forEach((dot, i) => {
      if (i === currentIndex) {
        dot.style.background = '#ffffff';
        dot.style.boxShadow = '0 0 0 4px rgba(30,144,255,0.15)';
        dot.setAttribute('aria-current', 'true');
      } else {
        dot.style.background = '#1E90FF';
        dot.style.boxShadow = 'none';
        dot.removeAttribute('aria-current');
      }
    });
  }

  function showSlide(index) {
    slides.forEach((s, i) => {
      const active = i === index;
      s.classList.toggle('active', active);
      s.setAttribute('aria-hidden', active ? 'false' : 'true');
      s.style.display = active ? '' : 'none';
    });
    currentIndex = index;
    updateDots();
  }

  function goToSlide(index) {
    if (index < 0) index = slides.length - 1;
    if (index >= slides.length) index = 0;
    showSlide(index);
  }
  function nextSlide() { goToSlide(currentIndex + 1); }
  function prevSlide() { goToSlide(currentIndex - 1); }

  nextBtn.addEventListener('click', () => { nextSlide(); resetAuto(); });
  prevBtn.addEventListener('click', () => { prevSlide(); resetAuto(); });

  [prevBtn, nextBtn].forEach(btn => {
    btn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); btn.click(); } });
  });

  function startAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => { nextSlide(); }, AUTO_INTERVAL);
  }
  function resetAuto() { startAuto(); }

  // init
  showSlide(currentIndex);
  startAuto();

  // pause on hover/focus and resume
  sliderContainer.addEventListener('mouseenter', () => clearInterval(autoTimer));
  sliderContainer.addEventListener('mouseleave', () => startAuto());
  sliderContainer.addEventListener('focusin', () => clearInterval(autoTimer));
  sliderContainer.addEventListener('focusout', () => startAuto());
});
// ...existing code...