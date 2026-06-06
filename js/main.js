/* ============================================================
   BRUTALIST PORTFOLIO — CINEMATIC GSAP ANIMATIONS
   10 scroll effects: parallax, text reveal, marquee, pinning,
   scale/rotate, staggered grid, counter, bg shifts, magnetic,
   smooth transitions
   ============================================================ */

gsap.registerPlugin(ScrollTrigger);

// Globals
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const IS_MOBILE = window.innerWidth < 768;

/* ============================================================
   HACKER INTRO — Matrix rain, terminal typing, progress bar
   ============================================================ */

function dismissIntroOverlay() {
    const overlay = document.getElementById('intro-overlay');
    if (overlay) {
        overlay.classList.add('is-hidden');
        overlay.style.display = 'none';
    }
}

function initMatrixRain(canvas) {
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const chars = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const fontSize = 14;
    const columns = Math.floor(canvas.width / fontSize);
    const drops = new Array(columns).fill(1);

    function draw() {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#00ff41';
        ctx.font = fontSize + 'px monospace';

        for (let i = 0; i < drops.length; i++) {
            const char = chars[Math.floor(Math.random() * chars.length)];
            ctx.fillText(char, i * fontSize, drops[i] * fontSize);

            if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
                drops[i] = 0;
            }
            drops[i]++;
        }
    }

    const interval = setInterval(draw, 40);
    canvas._matrixInterval = interval;
    return interval;
}

function typeTerminalLines(lines, container, progressFill, progressPct) {
    return new Promise((resolve) => {
        let lineIndex = 0;
        const totalChars = lines.reduce((sum, l) => sum + l.length, 0);
        let typedChars = 0;

        function typeNextLine() {
            if (lineIndex >= lines.length) {
                resolve();
                return;
            }

            const lineText = lines[lineIndex];
            const isAccess = lineIndex === lines.length - 1;
            const lineEl = document.createElement('div');
            lineEl.className = 'intro-line';
            if (isAccess) {
                lineEl.classList.add('intro-line--access');
                progressFill.classList.add('is-access');
            }
            lineEl.setAttribute('data-text', lineText);
            container.appendChild(lineEl);

            let charIndex = 0;
            lineEl.classList.add('is-typing');

            const typeInterval = setInterval(() => {
                if (charIndex < lineText.length) {
                    charIndex++;
                    lineEl.textContent = lineText.substring(0, charIndex);
                    typedChars++;

                    const pct = Math.round((typedChars / totalChars) * 100);
                    progressFill.style.width = pct + '%';
                    progressPct.textContent = pct + '%';
                } else {
                    clearInterval(typeInterval);
                    lineEl.classList.remove('is-typing');
                    lineEl.classList.add('is-done');
                    lineIndex++;

                    setTimeout(typeNextLine, 200);
                }
            }, 35);
        }

        typeNextLine();
    });
}

function initIntro() {
    return new Promise((resolve) => {
        const overlay = document.getElementById('intro-overlay');
        const canvas = document.getElementById('matrix-canvas');
        const linesContainer = document.getElementById('intro-lines');
        const progressFill = document.getElementById('intro-progress-fill');
        const progressPct = document.getElementById('intro-progress-pct');
        const skipBtn = document.getElementById('intro-skip');

        if (!overlay) {
            resolve();
            return;
        }

        // Skip if reduced motion or already seen
        if (REDUCED_MOTION || localStorage.getItem('dqh_intro_seen') === 'true') {
            dismissIntroOverlay();
            resolve();
            return;
        }

        // Terminal lines
        const terminalLines = [
            '> INITIALIZING SYSTEM...',
            '> LOADING PORTFOLIO...',
            '> IDENTITY: DUONG QUOC HUY',
            '> STATUS: ACTIVE',
            '> ACCESS GRANTED'
        ];

        let skipped = false;
        let dismissed = false;

        function skipIntro() {
            if (skipped) return;
            skipped = true;
            cleanupAndDismiss();
        }

        function cleanupAndDismiss() {
            if (dismissed) return;
            dismissed = true;
            if (canvas._matrixInterval) {
                clearInterval(canvas._matrixInterval);
            }
            skipBtn.removeEventListener('click', skipIntro);
            document.removeEventListener('keydown', onKeyDown);
            gsap.to(overlay, {
                opacity: 0,
                duration: 0.5,
                ease: 'power2.in',
                onComplete: () => {
                    dismissIntroOverlay();
                    localStorage.setItem('dqh_intro_seen', 'true');
                    resolve();
                }
            });
        }

        function onKeyDown(e) {
            if (e.key === 'Escape') {
                skipIntro();
            }
        }

        skipBtn.addEventListener('click', skipIntro);
        document.addEventListener('keydown', onKeyDown);

        initMatrixRain(canvas);

        typeTerminalLines(terminalLines, linesContainer, progressFill, progressPct).then(() => {
            if (skipped) return;

            const terminal = overlay.querySelector('.intro-terminal');
            terminal.classList.add('glitching');

            const accessLine = linesContainer.querySelector('.intro-line--access');
            if (accessLine) accessLine.classList.add('glitch-text');

            setTimeout(() => {
                cleanupAndDismiss();
            }, 800);
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    initIntro().then(() => {
        if (REDUCED_MOTION) {
            showAllElements();
            return;
        }

        // Init all animation systems
        initHeroPinning();
        initParallaxLayers();
        initTextReveals();
        initScrollMarquee();
        initAssignmentCards();
        initCounterAnimation();
        initBackgroundShifts();
        initMagneticCursor();
        initSmoothScroll();
        initHeaderScroll();
        initPdfModal();
    });
});

/* ============================================================
   1. HERO PINNING — Pin hero while parallax layers animate
   ============================================================ */

function initHeroPinning() {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    // Pin the hero for a cinematic scroll-away
    ScrollTrigger.create({
        trigger: hero,
        start: 'top top',
        end: '+=30%',
        pin: true,
        pinSpacing: true,
        scrub: false,
        onLeave: () => {
            // Fade hero content as we scroll past
            gsap.to('.hero-content', {
                opacity: 0,
                y: -60,
                duration: 0.6,
                ease: 'power2.in'
            });
        },
        onEnterBack: () => {
            gsap.to('.hero-content', {
                opacity: 1,
                y: 0,
                duration: 0.6,
                ease: 'power2.out'
            });
        }
    });

    // Hero entrance timeline
    const tl = gsap.timeline({
        defaults: { ease: 'power3.out', duration: 1 }
    });

    tl.to('.hero-name-line', {
        y: 0,
        opacity: 1,
        stagger: 0.15,
        delay: 0.3
    })
    .to('.hero-subtitle', {
        y: 0,
        opacity: 1,
        duration: 0.8
    }, '-=0.6')
    .to('.hero-cta', {
        y: 0,
        opacity: 1,
        duration: 0.7
    }, '-=0.5')
    .to('.hero-location', {
        y: 0,
        opacity: 1,
        duration: 0.6
    }, '-=0.4')
    .to('.hero-bg-avatar', {
        opacity: 1,
        duration: 1.2
    }, '-=0.8')
    .to('.hero-decoration', {
        opacity: 1,
        duration: 0.8
    }, '-=0.3');
}

/* ============================================================
   2. PARALLAX LAYERS — Different scroll speeds for depth
   ============================================================ */

function initParallaxLayers() {
    // Hero content moves slower (background feel)
    gsap.to('.hero-content', {
        y: -80,
        ease: 'none',
        scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: 1.5
        }
    });

    // Background avatar parallax — moves slower for depth
    gsap.to('.hero-bg-avatar', {
        y: -40,
        ease: 'none',
        scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: 2
        }
    });

    // Hero decoration moves at different speed (foreground)
    gsap.to('.hero-decoration', {
        y: 120,
        ease: 'none',
        scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: 1
        }
    });

    // About section parallax — text slides in from different direction
    gsap.from('.about-content', {
        y: 60,
        ease: 'none',
        scrollTrigger: {
            trigger: '.about',
            start: 'top bottom',
            end: 'top center',
            scrub: 2
        }
    });

    // Section headers have their own parallax
    gsap.utils.toArray('.section-header').forEach(header => {
        gsap.from(header, {
            y: 30,
            ease: 'none',
            scrollTrigger: {
                trigger: header,
                start: 'top bottom',
                end: 'top 70%',
                scrub: 1.5
            }
        });
    });
}

/* ============================================================
   3. TEXT REVEALS — SplitText-style character/word reveals
   ============================================================ */

function initTextReveals() {
    // Section tags slide in with clip-path reveal
    gsap.utils.toArray('.section-tag').forEach(tag => {
        gsap.fromTo(tag, 
            { x: -50, opacity: 0, clipPath: 'inset(0 100% 0 0)' },
            {
                x: 0,
                opacity: 1,
                clipPath: 'inset(0 0% 0 0)',
                duration: 1,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: tag,
                    start: 'top 88%',
                    toggleActions: 'play none none none'
                }
            }
        );
    });

    // About text — cinematic reveal with clip-path
    const aboutText = document.querySelector('.about-text');
    if (aboutText) {
        gsap.fromTo(aboutText,
            { y: 40, opacity: 0, clipPath: 'inset(0 0 100% 0)' },
            {
                y: 0,
                opacity: 1,
                clipPath: 'inset(0 0 0% 0)',
                duration: 1.2,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: aboutText,
                    start: 'top 85%',
                    toggleActions: 'play none none none'
                }
            }
        );
    }

    // Info rows — staggered slide-in with mask
    const infoRows = gsap.utils.toArray('.info-row');
    if (infoRows.length) {
        gsap.fromTo(infoRows,
            { x: -40, opacity: 0 },
            {
                x: 0,
                opacity: 1,
                duration: 0.7,
                stagger: 0.12,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: infoRows[0],
                    start: 'top 88%',
                    toggleActions: 'play none none none'
                }
            }
        );
    }

    // Dream section — dramatic reveal
    const dreamSection = document.querySelector('.about-dream');
    if (dreamSection) {
        gsap.fromTo(dreamSection,
            { y: 20, opacity: 0, scaleX: 0.9 },
            {
                y: 0,
                opacity: 1,
                scaleX: 1,
                duration: 0.9,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: dreamSection,
                    start: 'top 90%',
                    toggleActions: 'play none none none'
                }
            }
        );
    }

    // About decoration — fade in
    const aboutDeco = document.querySelector('.about-decoration');
    if (aboutDeco) {
        gsap.fromTo(aboutDeco,
            { opacity: 0, x: 30 },
            {
                opacity: 1,
                x: 0,
                duration: 0.8,
                delay: 0.3,
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: aboutDeco,
                    start: 'top 85%',
                    toggleActions: 'play none none none'
                }
            }
        );
    }

    // About links — staggered reveal
    const aboutLinks = gsap.utils.toArray('.about-link');
    if (aboutLinks.length) {
        gsap.fromTo(aboutLinks,
            { x: -20, opacity: 0 },
            {
                x: 0,
                opacity: 1,
                duration: 0.6,
                stagger: 0.15,
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: aboutLinks[0],
                    start: 'top 92%',
                    toggleActions: 'play none none none'
                }
            }
        );
    }
}

/* ============================================================
   4. SCROLL MARQUEE — Horizontal text that moves on scroll
   ============================================================ */

function initScrollMarquee() {
    const section = document.querySelector('.marquee-section');
    const track = document.querySelector('.marquee-track');
    if (!section || !track) return;

    // Clone track content for seamless loop
    const clone = track.innerHTML;
    track.innerHTML = clone + clone;

    // Calculate the scroll distance
    const totalWidth = track.scrollWidth / 2;

    gsap.to(track, {
        x: -totalWidth,
        ease: 'none',
        scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.5,
            invalidateOnRefresh: true
        }
    });

    // Also scale the text slightly as it passes through center
    gsap.utils.toArray('.marquee-text').forEach(text => {
        gsap.fromTo(text,
            { scale: 0.85, opacity: 0.08 },
            {
                scale: 1,
                opacity: 0.2,
                scrollTrigger: {
                    trigger: section,
                    start: 'top 80%',
                    end: 'center center',
                    scrub: 1
                }
            }
        );
    });
}

/* ============================================================
   5 & 6. ASSIGNMENT CARDS — Scale/rotate + staggered wave
   ============================================================ */

function initAssignmentCards() {
    const cards = gsap.utils.toArray('.assignment-card');
    if (!cards.length) return;

    // Create a staggered wave reveal
    // Cards enter with scale(0.85) → scale(1), slight rotation, opacity
    cards.forEach((card, i) => {
        // Stagger delay based on index
        const waveDelay = (i % 4) * 0.1 + Math.floor(i / 4) * 0.08;

        gsap.fromTo(card,
            {
                y: 80,
                opacity: 0,
                scale: 0.9,
                rotationX: 6,
                transformPerspective: 800
            },
            {
                y: 0,
                opacity: 1,
                scale: 1,
                rotationX: 0,
                duration: 1,
                delay: waveDelay,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: card,
                    start: 'top 92%',
                    toggleActions: 'play none none none'
                }
            }
        );

        // Parallax on cards as they scroll — subtle depth
        gsap.to(card, {
            y: -15 - (i * 3),
            ease: 'none',
            scrollTrigger: {
                trigger: card,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 2
            }
        });
    });

    // Also animate the section header for assignments
    const assignHeader = document.querySelector('.assignments .section-header');
    if (assignHeader) {
        gsap.fromTo(assignHeader,
            { y: 30, opacity: 0 },
            {
                y: 0,
                opacity: 1,
                duration: 0.8,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: assignHeader,
                    start: 'top 88%',
                    toggleActions: 'play none none none'
                }
            }
        );
    }
    
    // Week numbers — clip-path reveal after card appears
    const weekNums = gsap.utils.toArray('.week-number');
    weekNums.forEach((num, i) => {
        gsap.fromTo(num,
            { clipPath: 'inset(0 100% 0 0)' },
            {
                clipPath: 'inset(0 0% 0 0)',
                duration: 0.8,
                delay: 0.3 + (i % 4) * 0.1,
                ease: 'power3.inOut',
                scrollTrigger: {
                    trigger: num,
                    start: 'top 90%',
                    toggleActions: 'play none none none'
                }
            }
        );
    });
    
    // Topic dots — pop in
    const topicDots = gsap.utils.toArray('.topic-dot');
    topicDots.forEach((dot, i) => {
        gsap.fromTo(dot,
            { scale: 0, opacity: 0 },
            {
                scale: 1,
                opacity: 1,
                duration: 0.4,
                delay: 0.5 + (i % 4) * 0.1,
                ease: 'back.out(3)',
                scrollTrigger: {
                    trigger: dot,
                    start: 'top 92%',
                    toggleActions: 'play none none none'
                }
            }
        );
    });
}

/* ============================================================
   7. SCROLL-TRIGGERED COUNTER — Animate the student ID
   ============================================================ */

function initCounterAnimation() {
    const counterEl = document.querySelector('[data-counter]');
    if (!counterEl) return;

    const targetNumber = parseInt(counterEl.getAttribute('data-counter'), 10);
    const counterObj = { value: 0 };

    ScrollTrigger.create({
        trigger: counterEl,
        start: 'top 80%',
        once: true,
        onEnter: () => {
            gsap.to(counterObj, {
                value: targetNumber,
                duration: 2.5,
                ease: 'power2.out',
                onUpdate: () => {
                    counterEl.textContent = Math.floor(counterObj.value).toString().padStart(8, '0');
                }
            });
        }
    });
}

/* ============================================================
   8. BACKGROUND COLOR SHIFTS — Subtle bg transitions
   ============================================================ */

function initBackgroundShifts() {
    // About section gets a slightly different bg
    gsap.to('.about', {
        backgroundColor: '#0e0e0e',
        scrollTrigger: {
            trigger: '.about',
            start: 'top center',
            end: 'bottom center',
            scrub: 1
        }
    });

    // Assignments section shifts
    gsap.to('.assignments', {
        backgroundColor: '#0c0c0c',
        scrollTrigger: {
            trigger: '.assignments',
            start: 'top center',
            end: 'bottom center',
            scrub: 1
        }
    });

    // Marquee section — darker
    gsap.to('.marquee-section', {
        backgroundColor: '#080808',
        scrollTrigger: {
            trigger: '.marquee-section',
            start: 'top center',
            end: 'bottom center',
            scrub: 1
        }
    });

    // Footer — back to base
    gsap.to('.footer', {
        backgroundColor: '#0a0a0a',
        scrollTrigger: {
            trigger: '.footer',
            start: 'top bottom',
            end: 'top center',
            scrub: 1
        }
    });
}

/* ============================================================
   9. MAGNETIC CURSOR EFFECT — Interactive elements follow cursor
   ============================================================ */

function initMagneticCursor() {
    // Cursor follower
    const cursor = document.createElement('div');
    cursor.className = 'custom-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cursor);

    // Cursor styles injected
    Object.assign(cursor.style, {
        position: 'fixed',
        width: '16px',
        height: '16px',
        borderRadius: '50%',
        border: '1px solid var(--accent)',
        pointerEvents: 'none',
        zIndex: '10001',
        transform: 'translate(-50%, -50%)',
        transition: 'width 0.3s ease, height 0.3s ease, border-color 0.3s ease',
        mixBlendMode: 'difference',
        opacity: '0'
    });

    // Track mouse
    let mouseX = 0, mouseY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        cursor.style.opacity = '1';

        gsap.to(cursor, {
            x: mouseX,
            y: mouseY,
            duration: 0.5,
            ease: 'power2.out'
        });
    });

    // Hide on leave
    document.addEventListener('mouseleave', () => {
        cursor.style.opacity = '0';
    });

    // Magnetic effect on interactive elements
    const magneticElements = document.querySelectorAll('[data-magnetic], .download-btn, .view-btn, .footer-link');

    magneticElements.forEach(el => {
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            gsap.to(el, {
                x: x * 0.2,
                y: y * 0.2,
                duration: 0.4,
                ease: 'power2.out'
            });

            // Scale up cursor on magnetic elements
            cursor.style.width = '40px';
            cursor.style.height = '40px';
        });

        el.addEventListener('mouseleave', () => {
            gsap.to(el, {
                x: 0,
                y: 0,
                duration: 0.7,
                ease: 'elastic.out(1, 0.4)'
            });

            // Reset cursor size
            cursor.style.width = '16px';
            cursor.style.height = '16px';
        });
    });

    // Card tilt effect (3D perspective) + week number parallax
    const cards = document.querySelectorAll('.assignment-card');
    cards.forEach(card => {
        const weekNum = card.querySelector('.week-number');
        const docPreview = card.querySelector('.card-doc-preview');
        
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;

            gsap.to(card, {
                rotationY: x * 6,
                rotationX: -y * 6,
                transformPerspective: 800,
                duration: 0.4,
                ease: 'power2.out'
            });
            
            // Week number parallax — moves opposite to cursor
            if (weekNum) {
                gsap.to(weekNum, {
                    x: x * -20,
                    y: y * -12,
                    duration: 0.5,
                    ease: 'power2.out'
                });
            }
            
            // Doc preview subtle shift
            if (docPreview) {
                gsap.to(docPreview, {
                    x: x * 8,
                    y: y * 4,
                    duration: 0.6,
                    ease: 'power2.out'
                });
            }

            // Enlarge cursor on cards
            cursor.style.width = '60px';
            cursor.style.height = '60px';
        });

        card.addEventListener('mouseleave', () => {
            gsap.to(card, {
                rotationY: 0,
                rotationX: 0,
                duration: 0.7,
                ease: 'elastic.out(1, 0.5)'
            });
            
            if (weekNum) {
                gsap.to(weekNum, {
                    x: 0,
                    y: 0,
                    duration: 0.6,
                    ease: 'elastic.out(1, 0.5)'
                });
            }
            
            if (docPreview) {
                gsap.to(docPreview, {
                    x: 0,
                    y: 0,
                    duration: 0.5,
                    ease: 'power2.out'
                });
            }

            cursor.style.width = '16px';
            cursor.style.height = '16px';
        });
    });

    // Download + View button arrow animation
    const actionBtns = document.querySelectorAll('.download-btn, .view-btn');
    actionBtns.forEach(btn => {
        btn.addEventListener('mouseenter', () => {
            const arrow = btn.querySelector('.btn-arrow');
            if (arrow) gsap.to(arrow, { x: 4, duration: 0.3, ease: 'power2.out' });
        });
        btn.addEventListener('mouseleave', () => {
            const arrow = btn.querySelector('.btn-arrow');
            if (arrow) gsap.to(arrow, { x: 0, duration: 0.3, ease: 'power2.out' });
        });
    });
}

/* ============================================================
   10. SMOOTH SECTION TRANSITIONS — Cinematic reveals
   ============================================================ */

function initSmoothScroll() {
    // Handle anchor links with native smooth scroll (no ScrollToPlugin needed)
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Section reveal transitions — each section feels cinematic
    gsap.utils.toArray('section:not(.hero)').forEach(section => {
        // Fade in the entire section with a slight scale
        gsap.fromTo(section,
            { opacity: 0.7 },
            {
                opacity: 1,
                duration: 0.5,
                scrollTrigger: {
                    trigger: section,
                    start: 'top 80%',
                    end: 'top 30%',
                    scrub: 1
                }
            }
        );
    });

    // Horizontal rule animations — border-top on sections
    gsap.utils.toArray('.about, .assignments, .footer').forEach(section => {
        const borderTop = section;
        gsap.fromTo(borderTop,
            { borderTopColor: 'rgba(51, 51, 51, 0)' },
            {
                borderTopColor: 'rgba(51, 51, 51, 1)',
                duration: 0.8,
                scrollTrigger: {
                    trigger: borderTop,
                    start: 'top 90%',
                    toggleActions: 'play none none none'
                }
            }
        );
    });
}

/* ============================================================
   HEADER SCROLL EFFECT
   ============================================================ */

function initHeaderScroll() {
    const header = document.querySelector('.header');
    if (!header) return;

    ScrollTrigger.create({
        start: 'top -100',
        end: 99999,
        onUpdate: (self) => {
            if (self.direction === 1 && self.scroll() > 200) {
                gsap.to(header, {
                    y: -100,
                    duration: 0.3,
                    ease: 'power2.in'
                });
            } else {
                gsap.to(header, {
                    y: 0,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            }
        }
    });

    // Always show header at top
    ScrollTrigger.create({
        start: 0,
        end: 100,
        onLeave: () => {
            header.style.background = 'rgba(10, 10, 10, 0.95)';
            header.style.backdropFilter = 'blur(10px)';
        },
        onEnterBack: () => {
            header.style.background = 'linear-gradient(to bottom, #0a0a0a, transparent)';
            header.style.backdropFilter = 'none';
        }
    });
}

/* ============================================================
   REDUCED MOTION FALLBACK
   ============================================================ */

function showAllElements() {
    const selectors = [
        '.hero-name-line',
        '.hero-subtitle',
        '.hero-cta',
        '.hero-location',
        '.hero-bg-avatar',
        '.hero-decoration',
        '.section-tag',
        '.about-text',
        '.about-decoration',
        '.info-row',
        '.about-dream',
        '.about-link',
        '.assignment-card',
        '.marquee-text',
        '.week-number',
        '.topic-dot',
        '.card-accent-bar'
    ];

    selectors.forEach(selector => {
        document.querySelectorAll(selector).forEach(el => {
            el.style.opacity = '1';
            el.style.transform = 'none';
            el.style.clipPath = 'none';
        });
    });
}

/* ============================================================
   PDF MODAL — Inline viewer for assignment PDFs
   ============================================================ */

function initPdfModal() {
    const modal = document.getElementById('pdfModal');
    if (!modal) return;

    const backdrop = modal.querySelector('.pdf-modal-backdrop');
    const content = modal.querySelector('.pdf-modal-content');
    const titleEl = modal.querySelector('#pdfModalTitle');
    const frame = modal.querySelector('#pdfIframe');
    const closeBtn = modal.querySelector('.pdf-modal-close');
    const allViewBtns = document.querySelectorAll('.view-btn');

    function openModal(pdfSrc, title) {
        titleEl.textContent = title || 'PDF Viewer';
        frame.src = pdfSrc;
        modal.classList.add('is-active');
        document.body.style.overflow = 'hidden';

        gsap.fromTo(modal,
            { opacity: 0 },
            { opacity: 1, duration: 0.35, ease: 'power2.out' }
        );
        gsap.fromTo(content,
            { y: 40, scale: 0.97, opacity: 0 },
            { y: 0, scale: 1, opacity: 1, duration: 0.45, ease: 'power3.out', delay: 0.05 }
        );
    }

    function closeModal() {
        gsap.to(content, {
            y: 30, opacity: 0, duration: 0.25, ease: 'power2.in'
        });
        gsap.to(modal, {
            opacity: 0, duration: 0.3, ease: 'power2.in', delay: 0.1,
            onComplete: () => {
                modal.classList.remove('is-active');
                frame.src = '';
                document.body.style.overflow = '';
                gsap.set([modal, content], { clearProps: 'all' });
            }
        });
    }

    // Wire up all VIEW buttons
    allViewBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const pdfSrc = btn.getAttribute('data-pdf');
            const title = btn.getAttribute('data-title');
            if (pdfSrc) openModal(pdfSrc, title);
        });
    });

    // Close triggers
    closeBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('is-active')) {
            closeModal();
        }
    });
}

/* ============================================================
   CONSOLE EASTER EGG
   ============================================================ */

/* ============================================================
   REFLECTIONS SECTION — GSAP SCROLLTRIGGER
   ============================================================ */

function initReflectionsAnimations() {
    const cards = gsap.utils.toArray('.reflection-card');
    if (!cards.length) return;

    // Card entrance — fade + slide up with stagger
    cards.forEach((card, i) => {
        const accentColor = getComputedStyle(card).getPropertyValue('--card-accent').trim() || '#ff2a2a';

        gsap.set(card, { opacity: 0, y: 50 });

        ScrollTrigger.create({
            trigger: card,
            start: 'top 85%',
            once: true,
            onEnter: () => {
                gsap.to(card, {
                    opacity: 1,
                    y: 0,
                    duration: 0.8,
                    delay: i * 0.08,
                    ease: 'power3.out'
                });

                // Accent bar animate in
                const bar = card.querySelector('.reflection-accent-bar');
                if (bar) {
                    gsap.fromTo(bar,
                        { scaleX: 0, transformOrigin: 'left' },
                        { scaleX: 1, duration: 0.6, delay: 0.3 + i * 0.08, ease: 'power2.out' }
                    );
                }

                // Quote mark pulse
                const quote = card.querySelector('.reflection-quote-mark');
                if (quote) {
                    gsap.fromTo(quote,
                        { opacity: 0, scale: 0.5 },
                        { opacity: 0.1, scale: 1, duration: 0.5, delay: 0.2 + i * 0.08, ease: 'back.out(2)' }
                    );
                }

                // Number reveal
                const num = card.querySelector('.reflection-number');
                if (num) {
                    gsap.fromTo(num,
                        { opacity: 0, x: -20 },
                        { opacity: 0.25, x: 0, duration: 0.5, delay: 0.15 + i * 0.08, ease: 'power2.out' }
                    );
                }
            }
        });
    });

    // Geometric parallax
    const geos = gsap.utils.toArray('.reflection-geo');
    geos.forEach(geo => {
        gsap.to(geo, {
            y: -30,
            rotation: 15,
            ease: 'none',
            scrollTrigger: {
                trigger: geo.closest('.reflection-card'),
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1
            }
        });
    });

    // Section tag line reveal
    const sectionTag = document.querySelector('.reflections .section-tag');
    if (sectionTag) {
        gsap.fromTo(sectionTag,
            { opacity: 0, x: -30 },
            {
                opacity: 1,
                x: 0,
                duration: 0.6,
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: '.reflections',
                    start: 'top 80%',
                    once: true
                }
            }
        );
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initReflectionsAnimations);
} else {
    initReflectionsAnimations();
}

console.log('%c DƯƠNG QUỐC HUY ', 'background: #ff2a2a; color: #0a0a0a; font-family: monospace; font-size: 14px; padding: 4px 8px;');
console.log('%c AI PORTFOLIO // BRUTALIST EDITION // GSAP CINEMATIC ', 'color: #666; font-family: monospace; font-size: 10px;');
