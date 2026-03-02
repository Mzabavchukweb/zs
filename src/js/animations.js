// ─── Animation Engine ───
import gsap from 'gsap';

export function initScrollReveals() {
    const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => observer.observe(el));
}

export function initCounters() {
    const counters = document.querySelectorAll('[data-counter]');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => observer.observe(counter));
}

function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-counter'));
    const suffix = el.getAttribute('data-suffix') || '';
    const prefix = el.getAttribute('data-prefix') || '';
    const duration = 2000;
    const start = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(eased * target);
        el.textContent = prefix + current.toLocaleString() + suffix;

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    requestAnimationFrame(update);
}

export function initParallax() {
    const parallaxElements = document.querySelectorAll('[data-parallax]');

    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;
        parallaxElements.forEach(el => {
            const speed = parseFloat(el.getAttribute('data-parallax')) || 0.5;
            const rect = el.getBoundingClientRect();
            const visible = rect.top < window.innerHeight && rect.bottom > 0;
            if (visible) {
                const yPos = -(scrollY - el.offsetTop) * speed;
                el.style.transform = `translateY(${yPos}px)`;
            }
        });
    }, { passive: true });
}

export function initSplash() {
    const splash = document.querySelector('.splash-screen');
    if (!splash) return;

    document.body.style.overflow = 'hidden';

    function hideSplash() {
        splash.classList.add('hidden');
        document.body.style.overflow = '';
        setTimeout(() => splash.remove(), 600);
    }

    setTimeout(hideSplash, 2500);
}

export function initStaggerChildren() {
    const staggerParents = document.querySelectorAll('[data-stagger]');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const children = entry.target.children;
                Array.from(children).forEach((child, index) => {
                    setTimeout(() => {
                        child.classList.add('revealed');
                    }, index * 100);
                });
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    staggerParents.forEach(el => observer.observe(el));
}

// ─── Smooth page load ───
export function initPageTransition() {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s var(--ease-out)';

    window.addEventListener('load', () => {
        requestAnimationFrame(() => {
            document.body.style.opacity = '1';
        });
    });
}

// ─── GSAP Hero Timeline + Slider ───
export function initHeroTimeline() {
    const hero = document.querySelector('#hero');
    if (!hero) return;

    // Wait for GSAP
    const gsapReady = typeof gsap !== 'undefined';
    if (!gsapReady) {
        // Fallback: just show everything
        hero.querySelectorAll('.hero-char, .hero-eyebrow, .hero-info, .hero-cta, .hero-scroll-hint, .hero-slide-counter').forEach(el => {
            el.style.opacity = '1';
        });
        return;
    }

    const tl = gsap.timeline({
        delay: 2.6, // after splash screen
        defaults: { ease: 'power3.out' }
    });

    // 1. Eyebrow
    tl.fromTo('.hero-eyebrow',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6 }
    );

    // 2. Title characters — stagger in with rotateX + blur
    tl.fromTo('.hero-char',
        {
            opacity: 0,
            y: 60,
            rotateX: -80,
            filter: 'blur(8px)'
        },
        {
            opacity: 1,
            y: 0,
            rotateX: 0,
            filter: 'blur(0px)',
            duration: 0.7,
            stagger: 0.04,
            ease: 'back.out(1.2)'
        },
        '-=0.3'
    );

    // 3. Info line
    tl.fromTo('.hero-info',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.5 },
        '-=0.2'
    );

    // 4. CTA button
    tl.fromTo('.hero-cta',
        { opacity: 0, y: 20, scale: 0.9 },
        { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'back.out(1.5)' },
        '-=0.1'
    );

    // 5. Scroll hint
    tl.fromTo('.hero-scroll-hint',
        { opacity: 0 },
        { opacity: 1, duration: 0.8 },
        '-=0.2'
    );

    // 6. Slide counter
    tl.fromTo('.hero-slide-counter',
        { opacity: 0 },
        { opacity: 1, duration: 0.6 },
        '-=0.6'
    );

    // ─── Photo Slider ───
    initHeroSlider();

    // ─── Mouse Parallax ───
    initHeroMouseParallax();

    // ─── Scroll Fade ───
    initHeroScrollFade();
}

// ─── Photo Slider — smooth crossfade (no flicker) ───
function initHeroSlider() {
    const slides = document.querySelectorAll('.hero-slide');
    const counterEl = document.querySelector('.hero-slide-current');
    if (slides.length === 0) return;

    let currentIndex = 0;
    let isTransitioning = false;
    const interval = 7000; // match Ken Burns animation duration

    function goToSlide(nextIndex) {
        if (isTransitioning) return;

        const prevSlide = slides[currentIndex];
        const newIndex = nextIndex % slides.length;
        const nextSlide = slides[newIndex];

        if (prevSlide === nextSlide) return;
        isTransitioning = true;

        // Previous slide: move from active → prev (CSS animation fades it out)
        prevSlide.classList.remove('active');
        prevSlide.classList.add('prev');

        // New slide: activate (CSS transition fades in + Ken Burns starts)
        nextSlide.classList.add('active');

        // Clean up prev class when its fade-out animation ends
        function onPrevDone() {
            prevSlide.classList.remove('prev');
            prevSlide.removeEventListener('animationend', onPrevDone);
            isTransitioning = false;
        }
        prevSlide.addEventListener('animationend', onPrevDone);

        // Safety timeout in case animationend doesn't fire
        setTimeout(() => {
            if (prevSlide.classList.contains('prev')) {
                prevSlide.classList.remove('prev');
                isTransitioning = false;
            }
        }, 2200);

        currentIndex = newIndex;

        // Update counter
        if (counterEl) {
            counterEl.textContent = String(currentIndex + 1).padStart(2, '0');
        }
    }

    setInterval(() => {
        goToSlide(currentIndex + 1);
    }, interval);
}

// ─── Mouse Parallax + Scroll Fade (combined to avoid transform conflicts) ───
function initHeroMouseParallax() {
    const heroContent = document.querySelector('[data-parallax-hero]');
    const heroSection = document.querySelector('.hero');
    if (!heroContent || !heroSection) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Mouse parallax state
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    const ease = 0.05;
    const contentIntensity = 10;

    // Don't apply scroll opacity until intro animation has completed
    let introComplete = false;
    setTimeout(() => { introComplete = true; }, 4500);

    if (!reducedMotion) {
        heroSection.addEventListener('mousemove', (e) => {
            const rect = heroSection.getBoundingClientRect();
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            targetX = -((e.clientX - rect.left - centerX) / centerX);
            targetY = -((e.clientY - rect.top - centerY) / centerY);
        });

        heroSection.addEventListener('mouseleave', () => {
            targetX = 0;
            targetY = 0;
        });
    }

    // Combined animation loop — content parallax + scroll fade in one rAF
    let rafId;
    function animate() {
        // Mouse parallax interpolation
        currentX += (targetX - currentX) * ease;
        currentY += (targetY - currentY) * ease;

        // Only snap to 0 when very close, prevents micro-jitter
        if (Math.abs(currentX) < 0.001) currentX = 0;
        if (Math.abs(currentY) < 0.001) currentY = 0;

        // Scroll fade (only after GSAP intro finishes)
        const scrollY = window.scrollY;
        const heroHeight = heroSection.offsetHeight;
        const progress = Math.min(scrollY / (heroHeight * 0.6), 1);
        const scrollOpacity = introComplete ? (1 - progress) : 1;
        const scrollY_offset = -scrollY * 0.12;

        // Combined transform on hero content (parallax + scroll offset)
        heroContent.style.transform = `translate3d(${currentX * contentIntensity}px, ${(currentY * contentIntensity) + scrollY_offset}px, 0)`;
        heroContent.style.opacity = scrollOpacity;

        // NOTE: We do NOT transform .hero-slider here.
        // Slide transforms are handled purely by CSS animations (heroKenBurns)
        // to avoid JS/CSS transform conflicts that cause flickering.

        rafId = requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
}

// ─── Scroll Fade (now handled inside initHeroMouseParallax) ───
function initHeroScrollFade() {
    // Intentionally empty — scroll fade is now combined with mouse parallax
    // to prevent transform conflicts that caused flickering
}

// ─── BlurText — word-by-word blur reveal for section titles ───
export function initBlurText() {
    const titles = document.querySelectorAll('.section-title');
    if (!titles.length) return;

    titles.forEach(title => {
        // Skip the hero title (it has its own GSAP animation)
        if (title.closest('.hero-center')) return;

        // Remove the old reveal class (we handle the animation ourselves now)
        title.classList.remove('reveal', 'reveal-left', 'reveal-right', 'reveal-scale');

        // Parse children: mix of text nodes and <span class="accent-text"> etc.
        const fragments = [];
        title.childNodes.forEach(node => {
            if (node.nodeType === Node.TEXT_NODE) {
                const words = node.textContent.trim().split(/\s+/).filter(w => w.length);
                words.forEach(word => fragments.push({ text: word, accent: false }));
            } else if (node.nodeType === Node.ELEMENT_NODE) {
                const words = node.textContent.trim().split(/\s+/).filter(w => w.length);
                const isAccent = node.classList.contains('accent-text');
                words.forEach(word => fragments.push({ text: word, accent: isAccent }));
            }
        });

        if (fragments.length === 0) return;

        // Store original inline styles
        const origStyle = title.getAttribute('style') || '';

        // Clear and rebuild
        title.innerHTML = '';
        title.classList.add('blur-text-ready');
        if (origStyle) title.setAttribute('style', origStyle);

        fragments.forEach((frag, i) => {
            const span = document.createElement('span');
            span.classList.add('blur-word');
            span.textContent = frag.text;
            if (frag.accent) {
                span.classList.add('accent-text');
            }
            // Stagger delay via inline style
            span.style.animationDelay = `${i * 0.12}s`;
            title.appendChild(span);

            // Add word-space between words (except last)
            if (i < fragments.length - 1) {
                const spacer = document.createElement('span');
                spacer.classList.add('blur-word-space');
                spacer.setAttribute('aria-hidden', 'true');
                title.appendChild(spacer);
            }
        });
    });

    // Use IntersectionObserver to trigger animation when titles scroll into view
    const blurTitles = document.querySelectorAll('.blur-text-ready');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const words = entry.target.querySelectorAll('.blur-word');
                words.forEach(word => {
                    word.classList.add('blur-word--animate');
                });
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -40px 0px'
    });

    blurTitles.forEach(title => observer.observe(title));
}

// ─── Initialize all animations ───
export function initAllAnimations() {
    initPageTransition();
    initScrollReveals();
    initCounters();
    initParallax();
    initStaggerChildren();
    initHeroTimeline();
    initBlurText();
}
