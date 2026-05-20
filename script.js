document.addEventListener("DOMContentLoaded", () => {

  // ──────────────────────────────────────────────
  // Cinematic Smooth Scrolling Engine (Desktop)
  // ──────────────────────────────────────────────
  class SmoothScrollEngine {
    constructor() {
      this.targetY = window.scrollY;
      this.currentY = window.scrollY;
      this.ease = 0.075; // Luxurious, soft momentum coefficient
      this.isMoving = false;
      this.isBlocked = false;
      
      // Touch capability check to respect native mobile momentum scrolling
      this.isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      
      if (!this.isTouchDevice) {
        this.init();
      }
    }
    
    init() {
      // Deactivate native jump scrolling
      document.documentElement.style.scrollBehavior = 'auto';
      
      // Custom wheel listener
      window.addEventListener('wheel', (e) => this.onWheel(e), { passive: false });
      
      // Update target and current on native scroll events (drag/reload)
      window.addEventListener('scroll', () => {
        if (!this.isMoving) {
          this.targetY = window.scrollY;
          this.currentY = window.scrollY;
        }
      }, { passive: true });
      
      // Key down listener for accessibility
      window.addEventListener('keydown', (e) => this.onKeydown(e));
    }
    
    onWheel(e) {
      if (this.isBlocked) return;
      e.preventDefault();
      
      // Smooth interpolation calculation
      this.targetY += e.deltaY * 0.85;
      this.targetY = Math.max(0, Math.min(this.targetY, document.documentElement.scrollHeight - window.innerHeight));
      
      this.startLoop();
    }
    
    onKeydown(e) {
      if (this.isBlocked) return;
      
      let amount = 0;
      const key = e.key;
      
      if (key === 'ArrowDown') amount = 100;
      else if (key === 'ArrowUp') amount = -100;
      else if (key === 'PageDown') amount = window.innerHeight * 0.8;
      else if (key === 'PageUp') amount = -window.innerHeight * 0.8;
      else if (key === 'Spacebar' || key === ' ') amount = e.shiftKey ? -window.innerHeight * 0.8 : window.innerHeight * 0.8;
      else if (key === 'Home') this.targetY = 0;
      else if (key === 'End') this.targetY = document.documentElement.scrollHeight - window.innerHeight;
      
      if (amount !== 0) {
        e.preventDefault();
        this.targetY += amount;
        this.targetY = Math.max(0, Math.min(this.targetY, document.documentElement.scrollHeight - window.innerHeight));
        this.startLoop();
      }
    }
    
    scrollTo(targetPosition) {
      this.targetY = Math.max(0, Math.min(targetPosition, document.documentElement.scrollHeight - window.innerHeight));
      this.startLoop();
    }
    
    startLoop() {
      if (!this.isMoving) {
        this.isMoving = true;
        requestAnimationFrame(() => this.updateLoop());
      }
    }
    
    updateLoop() {
      if (!this.isMoving) return;
      
      const diff = this.targetY - this.currentY;
      this.currentY += diff * this.ease;
      
      window.scrollTo(0, this.currentY);
      
      if (Math.abs(diff) < 0.25) {
        this.currentY = this.targetY;
        window.scrollTo(0, this.targetY);
        this.isMoving = false;
      } else {
        requestAnimationFrame(() => this.updateLoop());
      }
    }
  }
  
  const smoothScroll = new SmoothScrollEngine();

  // ──────────────────────────────────────────────
  // Mobile Menu Toggle
  // ──────────────────────────────────────────────
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  if (mobileBtn && mobileMenu) {
    const closeMenu = () => {
      mobileBtn.classList.remove('open');
      mobileMenu.classList.remove('active');
      document.body.style.overflow = '';
    };

    const toggleMenu = () => {
      const isOpen = mobileMenu.classList.contains('active');
      if (isOpen) {
        closeMenu();
      } else {
        mobileBtn.classList.add('open');
        mobileMenu.classList.add('active');
        document.body.style.overflow = 'hidden';
      }
    };

    mobileBtn.addEventListener('click', toggleMenu);

    mobileLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        // For anchor links on the same page, close menu and smooth scroll
        if (href && href.startsWith('#')) {
          e.preventDefault();
          closeMenu();
          const target = document.querySelector(href);
          if (target) {
            setTimeout(() => {
              const targetOffset = target.getBoundingClientRect().top + window.scrollY;
              if (smoothScroll && !smoothScroll.isTouchDevice) {
                smoothScroll.scrollTo(targetOffset);
              } else {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }, 300);
          }
        } else {
          // External page link (e.g. about.html) — just close menu
          closeMenu();
        }
      });
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('active')) {
        closeMenu();
      }
    });
  }

  // ──────────────────────────────────────────────
  // Unified Scroll Experience (Smart Navbar & Scroll Progress)
  // ──────────────────────────────────────────────
  const navbar = document.getElementById('navbar');
  const heroEl = document.querySelector('.hero-sequence') || document.querySelector('.about-hero');
  const progressBar = document.getElementById('scroll-progress');

  if (navbar || progressBar) {
    let lastScrollY = window.scrollY;
    let ticking = false;

    const updateScrollEffects = () => {
      const currentScrollY = window.scrollY;

      // Update smart navbar if present
      if (navbar) {
        const heroBottom = heroEl ? heroEl.getBoundingClientRect().bottom : 0;
        const pastHero = heroEl ? heroBottom < 0 : currentScrollY > window.innerHeight;

        if (!pastHero) {
          // Inside hero — always show transparent navbar
          navbar.classList.remove('hidden');
          navbar.classList.remove('navbar-solid');
        } else {
          // Past hero — Apple-inspired smart hide/show
          if (currentScrollY > lastScrollY && currentScrollY > 200) {
            navbar.classList.add('hidden');
          } else {
            navbar.classList.remove('hidden');
            navbar.classList.add('navbar-solid');
          }
        }
      }

      // Update sleek thin progress bar if present
      if (progressBar) {
        const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPercentage = scrollHeight > 0 ? (currentScrollY / scrollHeight) * 100 : 0;
        progressBar.style.width = `${scrollPercentage}%`;
      }

      lastScrollY = currentScrollY;
      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(updateScrollEffects);
        ticking = true;
      }
    }, { passive: true });
    
    // Run initial cycle to sync progress on page reload
    updateScrollEffects();
  }

  // ──────────────────────────────────────────────
  // Smooth Scroll for Anchor Links (Desktop Nav)
  // ──────────────────────────────────────────────
  document.querySelectorAll('.nav-links a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#') && href.length > 1) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          const targetOffset = target.getBoundingClientRect().top + window.scrollY;
          if (smoothScroll && !smoothScroll.isTouchDevice) {
            smoothScroll.scrollTo(targetOffset);
          } else {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      }
    });
  });

  // ──────────────────────────────────────────────
  // Intersection Observer — Fade & Blur Animations
  // ──────────────────────────────────────────────
  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -10% 0px',
    threshold: 0.1
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.fade-up, .fade-down, .fade-left, .fade-right, .reveal-on-scroll').forEach(el => {
    observer.observe(el);
  });

  // ──────────────────────────────────────────────
  // Subtle Parallax for About Images
  // ──────────────────────────────────────────────
  const parallaxBg = document.querySelector('.parallax-bg');
  const parallaxInner = document.querySelector('.parallax-img-inner');

  if (parallaxBg || parallaxInner) {
    let parallaxTicking = false;

    window.addEventListener('scroll', () => {
      if (!parallaxTicking) {
        requestAnimationFrame(() => {
          const scrollY = window.scrollY;
          if (parallaxBg && scrollY < window.innerHeight) {
            parallaxBg.style.transform = `translateY(${scrollY * 0.15}px)`;
          }
          if (parallaxInner) {
            const rect = parallaxInner.getBoundingClientRect();
            if (rect.top < window.innerHeight && rect.bottom > 0) {
              const offset = (window.innerHeight - rect.top) * 0.08;
              parallaxInner.style.transform = `translateY(-${offset}px) scale(1.1)`;
            }
          }
          parallaxTicking = false;
        });
        parallaxTicking = true;
      }
    }, { passive: true });
  }

  // ──────────────────────────────────────────────
  // Canvas Scroll Sequence (Hero Section — Homepage Only)
  // ──────────────────────────────────────────────
  const canvas = document.getElementById("hero-canvas");
  if (canvas) {
    const context = canvas.getContext("2d");
    canvas.width = 1920;
    canvas.height = 1080;

    const frameCount = 240;
    const currentFrame = index => (
      `public/images/hersection/ezgif-frame-${(index + 1).toString().padStart(3, '0')}.png`
    );

    const images = [];
    let lastFrameIndex = -1;
    const heroSequence = document.querySelector('.hero-sequence');
    
    // Cache the total scrollable height on load and resize to prevent heavy layout reflows during scroll
    let cachedScrollHeight = heroSequence ? heroSequence.scrollHeight - window.innerHeight : 1;
    window.addEventListener('resize', () => {
      if (heroSequence) {
        cachedScrollHeight = heroSequence.scrollHeight - window.innerHeight;
      }
    }, { passive: true });

    // Load first frame immediately
    const firstImage = new Image();
    firstImage.src = currentFrame(0);
    firstImage.onload = () => {
      context.drawImage(firstImage, 0, 0, canvas.width, canvas.height);
      lastFrameIndex = 0;
    };

    // Preload remaining frames in background utilizing requestIdleCallback
    // to prevent blocking main UI thread on load
    const preloadFrames = () => {
      for (let i = 0; i < frameCount; i++) {
        const img = new Image();
        img.src = currentFrame(i);
        images.push(img);
      }
    };
    if (window.requestIdleCallback) {
      window.requestIdleCallback(preloadFrames);
    } else {
      setTimeout(preloadFrames, 150);
    }

    let canvasTicking = false;

    window.addEventListener('scroll', () => {
      if (!canvasTicking) {
        requestAnimationFrame(() => {
          // Extremely fast window.scrollY cache calculation completely avoiding layout-thrashing getBoundingClientRect()
          const scrollY = window.scrollY;
          let scrollFraction = scrollY / (cachedScrollHeight || 1);
          scrollFraction = Math.max(0, Math.min(1, scrollFraction));

          const frameIndex = Math.min(
            frameCount - 1,
            Math.floor(scrollFraction * frameCount)
          );

          // Redraw ONLY when the index actually changes, saving up to 90% CPU draw cycles!
          if (frameIndex !== lastFrameIndex) {
            const currentImg = images[frameIndex];
            if (currentImg && currentImg.complete) {
              context.drawImage(currentImg, 0, 0, canvas.width, canvas.height);
              lastFrameIndex = frameIndex;
            } else if (frameIndex === 0 && firstImage.complete) {
              context.drawImage(firstImage, 0, 0, canvas.width, canvas.height);
              lastFrameIndex = 0;
            }
          }

          // Handle Text visibility with highly-optimized state comparison to avoid redundant DOM writes
          const step1 = document.querySelector('.step-1');
          const step2 = document.querySelector('.step-2');
          const step3 = document.querySelector('.step-3');

          const updateTextState = (el, start, end) => {
            if (!el) return;
            const shouldBeActive = scrollFraction >= start && scrollFraction <= end;
            const shouldBeExit = scrollFraction > end;

            if (shouldBeActive) {
              if (!el.classList.contains('active')) el.classList.add('active');
              if (el.classList.contains('exit')) el.classList.remove('exit');
            } else if (shouldBeExit) {
              if (el.classList.contains('active')) el.classList.remove('active');
              if (!el.classList.contains('exit')) el.classList.add('exit');
            } else {
              if (el.classList.contains('active')) el.classList.remove('active');
              if (el.classList.contains('exit')) el.classList.remove('exit');
            }
          };

          updateTextState(step1, 0.02, 0.25);
          updateTextState(step2, 0.35, 0.60);
          updateTextState(step3, 0.70, 0.98);

          canvasTicking = false;
        });
        canvasTicking = true;
      }
    }, { passive: true });
  }

  // ──────────────────────────────────────────────
  // FAQ Accordion
  // ──────────────────────────────────────────────
  const accordionItems = document.querySelectorAll('.accordion-item');
  accordionItems.forEach(item => {
    const header = item.querySelector('.accordion-header');
    if (!header) return;

    header.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // Close all others
      accordionItems.forEach(other => {
        if (other !== item) {
          other.classList.remove('active');
          const otherBtn = other.querySelector('.accordion-header');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        }
      });

      // Toggle current
      item.classList.toggle('active');
      header.setAttribute('aria-expanded', isActive ? 'false' : 'true');
    });
  });

  // ──────────────────────────────────────────────
  // Documentary Timeline Scroll Progress (About Page)
  // ──────────────────────────────────────────────
  const timeline = document.querySelector('.documentary-timeline');
  const progress = document.querySelector('.timeline-progress-indicator');

  if (timeline && progress) {
    let timelineTicking = false;

    const handleTimelineScroll = () => {
      const rect = timeline.getBoundingClientRect();
      const viewportHeight = window.innerHeight;

      const startTrigger = viewportHeight * 0.8;
      const currentProgress = startTrigger - rect.top;
      const totalDist = rect.height - viewportHeight * 0.3;

      let percentage = (currentProgress / totalDist) * 100;
      percentage = Math.max(0, Math.min(100, percentage));

      progress.style.height = `${percentage}%`;
      timelineTicking = false;
    };

    window.addEventListener('scroll', () => {
      if (!timelineTicking) {
        requestAnimationFrame(handleTimelineScroll);
        timelineTicking = true;
      }
    }, { passive: true });

    handleTimelineScroll();
  }

  // ──────────────────────────────────────────────
  // Cinematic Audio Controller (About Page Only)
  // ──────────────────────────────────────────────
  const audioEl = document.getElementById('about-music');
  const soundBtn = document.getElementById('sound-toggle');

  if (audioEl && soundBtn) {
    let isPlaying = false;
    let fadeInterval = null;
    const maxVolume = 0.35;      // Ambient level — not overpowering
    const fadeDuration = 1200;   // 1.2s smooth fade
    const fadeSteps = 30;

    // Smooth volume fade helper
    const fadeVolume = (from, to, callback) => {
      clearInterval(fadeInterval);
      const stepTime = fadeDuration / fadeSteps;
      const stepSize = (to - from) / fadeSteps;
      let currentStep = 0;

      fadeInterval = setInterval(() => {
        currentStep++;
        const newVol = from + (stepSize * currentStep);
        audioEl.volume = Math.max(0, Math.min(1, newVol));

        if (currentStep >= fadeSteps) {
          clearInterval(fadeInterval);
          audioEl.volume = Math.max(0, Math.min(1, to));
          if (callback) callback();
        }
      }, stepTime);
    };

    // Toggle play/pause
    soundBtn.addEventListener('click', () => {
      if (!isPlaying) {
        // Start playing with fade-in
        audioEl.volume = 0;
        audioEl.play().then(() => {
          isPlaying = true;
          soundBtn.classList.add('playing');
          soundBtn.setAttribute('title', 'Pause ambient music');
          fadeVolume(0, maxVolume);
        }).catch(() => {
          // Browser blocked playback — silently handle
        });
      } else {
        // Fade out then pause
        fadeVolume(audioEl.volume, 0, () => {
          audioEl.pause();
          isPlaying = false;
          soundBtn.classList.remove('playing');
          soundBtn.setAttribute('title', 'Play ambient music');
        });
      }
    });

    // Pause when tab is hidden, resume when visible
    document.addEventListener('visibilitychange', () => {
      if (!isPlaying) return;
      if (document.hidden) {
        audioEl.volume = 0;
        audioEl.pause();
      } else {
        audioEl.play().then(() => {
          fadeVolume(0, maxVolume);
        }).catch(() => {});
      }
    });
  }

  // ──────────────────────────────────────────────
  // Background Video Autoplay Safe-Trigger
  // ──────────────────────────────────────────────
  const bgVideo = document.querySelector('video.hero-video-bg');
  if (bgVideo) {
    // Explicitly guarantee muted status (browsers block autoplay if not strictly muted)
    bgVideo.muted = true;
    bgVideo.defaultMuted = true;
    
    // Explicitly play the video
    const playPromise = bgVideo.play();
    if (playPromise !== undefined) {
      playPromise.catch(error => {
        console.warn("Autoplay blocked by browser security policy. Video will start on user interaction.", error);
        
        // Fallback: Play on first touch or click interaction
        const playOnInteraction = () => {
          bgVideo.play().catch(() => {});
          document.removeEventListener('click', playOnInteraction);
          document.removeEventListener('touchstart', playOnInteraction);
        };
        document.addEventListener('click', playOnInteraction, { passive: true });
        document.addEventListener('touchstart', playOnInteraction, { passive: true });
      });
    }
  }

});
