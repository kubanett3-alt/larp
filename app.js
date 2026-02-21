/**
 * OBSCURA PREMIUM APPLICATION LOGIC
 */

document.addEventListener('DOMContentLoaded', () => {
    initRouter();
    initTabs();
    initCanvas();
    initStats();
    window.addEventListener('scroll', handleNavbar);
});

// DYNAMIC STATS
function initStats() {
    const playerStat = document.getElementById('stat-players');
    if (!playerStat) return;

    let basePlayers = 1248;
    setInterval(() => {
        const change = Math.floor(Math.random() * 5) - 2;
        basePlayers += change;
        playerStat.textContent = basePlayers.toLocaleString();
    }, 3000);
}

// ENVIRONMENT DETECTION
const isLocalFile = window.location.protocol === 'file:';

// ROUTER LOGIC
function initRouter() {
    const getPath = () => {
        if (isLocalFile) {
            return window.location.hash.replace('#', '') || 'default';
        }
        return window.location.pathname;
    };

    const navigate = (path) => {
        if (path === 'load' || path === '/load') {
            runPreloader();
        } else if (path === 'main' || path === '/main') {
            skipPreloader();
        } else {
            // Initial entry: Start with load
            runPreloader();
            updateURL('load');
        }
    };

    const updateURL = (path) => {
        const target = isLocalFile ? `#${path}` : `/${path}`;
        window.history.replaceState({}, '', target);
    };

    // Initial Nav
    navigate(getPath());

    // Handle back/forward/hash navigation
    const navHandler = () => {
        const path = getPath();
        if (path === 'load' || path === '/load') location.reload();
        if (path === 'main' || path === '/main') skipPreloader();
    };

    window.addEventListener(isLocalFile ? 'hashchange' : 'popstate', navHandler);
}

function runPreloader() {
    const loader = document.getElementById('preloader');
    const bar = document.getElementById('loadBar');
    const status = document.getElementById('loadStatus');
    if (!loader) return;

    document.body.style.overflow = 'hidden';

    const steps = [
        { progress: 20, text: 'LOADING ASSETS...' },
        { progress: 50, text: 'ESTABLISHING SECURE CONNECTION...' },
        { progress: 80, text: 'DECRYPTING INTERFACE...' },
        { progress: 100, text: 'SYSTEM READY' }
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
        if (currentStep < steps.length) {
            bar.style.width = `${steps[currentStep].progress}%`;
            status.textContent = steps[currentStep].text;
            currentStep++;
        } else {
            clearInterval(interval);
            setTimeout(() => {
                loader.classList.add('hidden');
                document.body.style.overflow = 'auto';

                // Final URL update to /main or #main
                const nextPath = isLocalFile ? '#main' : '/main';
                window.history.pushState({}, '', nextPath);
            }, 500);
        }
    }, 400);
}

function skipPreloader() {
    const loader = document.getElementById('preloader');
    if (loader) loader.classList.add('hidden');
    document.body.style.overflow = 'auto';
}

// TAB SYSTEM
function initTabs() {
    const links = document.querySelectorAll('.nav-link[data-tab]');
    const triggers = document.querySelectorAll('[data-tab-trigger]');

    window.switchTab = (tabId) => {
        // Update Sections
        document.querySelectorAll('.tab-section').forEach(section => {
            section.classList.remove('active');
            if (section.id === `tab-${tabId}`) {
                section.classList.add('active');
            }
        });

        // Update Nav Links
        links.forEach(link => {
            link.classList.toggle('active', link.getAttribute('data-tab') === tabId);
        });

        // Scroll Top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    links.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href && href.startsWith('#')) {
                e.preventDefault();
                window.switchTab(link.getAttribute('data-tab'));
            }
        });
    });

    triggers.forEach(trigger => {
        trigger.addEventListener('click', () => {
            window.switchTab(trigger.getAttribute('data-tab-trigger'));
        });
    });
}

// NAVBAR EFFECT
function handleNavbar() {
    const nav = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        nav.style.height = '70px';
        nav.style.background = 'rgba(5, 5, 5, 0.95)';
    } else {
        nav.style.height = '80px';
        nav.style.background = 'rgba(5, 5, 5, 0.8)';
    }
}

// BACKGROUND CANVAS (Sophisticated Particle System)
function initCanvas() {
    const canvas = document.getElementById('bgCanvas');
    const ctx = canvas.getContext('2d');
    let particles = [];

    const resize = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', resize);
    resize();

    class Particle {
        constructor() {
            this.reset();
        }

        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 0.5;
            this.speedX = Math.random() * 0.5 - 0.25;
            this.speedY = Math.random() * 0.5 - 0.25;
            this.alpha = Math.random() * 0.5 + 0.1;
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
            if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
        }

        draw() {
            ctx.fillStyle = `rgba(255, 45, 85, ${this.alpha})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    for (let i = 0; i < 100; i++) {
        particles.push(new Particle());
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particles.forEach((p, index) => {
            p.update();
            p.draw();

            // Connect lines
            for (let j = index + 1; j < particles.length; j++) {
                const dist = Math.hypot(p.x - particles[j].x, p.y - particles[j].y);
                if (dist < 150) {
                    ctx.strokeStyle = `rgba(255, 45, 85, ${0.1 * (1 - dist / 150)})`;
                    ctx.lineWidth = 0.5;
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        });

        requestAnimationFrame(animate);
    }

    animate();
}
