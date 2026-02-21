// ── PRELOADER SEQUENCER ─────────────────────────────────────
const loadBar = document.getElementById('loadBar');
const loadStatus = document.getElementById('loadStatus');
const preloader = document.getElementById('preloader');
const content = document.body;

const stages = [
    { pct: 20, text: 'Wczytywanie modułów jądra...' },
    { pct: 45, text: 'Nawiązywanie bezpiecznego połączenia...' },
    { pct: 70, text: 'Szyfrowanie pakietów danych...' },
    { pct: 90, text: 'Autoryzacja dostępu...' },
    { pct: 100, text: 'Gotowy' }
];

let currentStage = 0;

function runPreloader() {
    if (currentStage >= stages.length) {
        setTimeout(() => {
            preloader.classList.add('hidden');
            content.classList.add('reveal-active');
        }, 500);
        return;
    }

    const stage = stages[currentStage];
    loadBar.style.width = stage.pct + '%';
    loadStatus.textContent = stage.text;

    currentStage++;
    const delay = Math.random() * 400 + 400; // random realistic delay
    setTimeout(runPreloader, delay);
}

window.addEventListener('load', runPreloader);

// ── PARTICLE BACKGROUND ────────────────────────────────────
const cv = document.getElementById('bgCanvas');
const cx = cv.getContext('2d');
let W = cv.width = window.innerWidth;
let H = cv.height = window.innerHeight;

window.addEventListener('resize', () => {
    W = cv.width = window.innerWidth;
    H = cv.height = window.innerHeight;
});

class Particle {
    constructor() {
        this.reset();
    }
    reset() {
        this.x = Math.random() * W;
        this.y = Math.random() * H;
        this.vx = (Math.random() - 0.5) * 0.4;
        this.vy = (Math.random() - 0.5) * 0.4;
        this.size = Math.random() * 1.5 + 0.5;
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
    }
    draw() {
        cx.fillStyle = 'rgba(68, 136, 255, 0.2)';
        cx.beginPath();
        cx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        cx.fill();
    }
}

const particles = Array.from({ length: 80 }, () => new Particle());

function animate() {
    cx.clearRect(0, 0, W, H);

    // Draw grid
    cx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
    cx.lineWidth = 1;
    for (let x = 0; x < W; x += 80) { cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x, H); cx.stroke(); }
    for (let y = 0; y < H; y += 80) { cx.beginPath(); cx.moveTo(0, y); cx.lineTo(W, y); cx.stroke(); }

    particles.forEach(p => {
        p.update();
        p.draw();
    });

    // Draw connections
    cx.strokeStyle = 'rgba(68, 136, 255, 0.05)';
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 150) {
                cx.beginPath();
                cx.moveTo(particles[i].x, particles[i].y);
                cx.lineTo(particles[j].x, particles[j].y);
                cx.stroke();
            }
        }
    }

    requestAnimationFrame(animate);
}

animate();

// ── TAB SWITCHER ───────────────────────────────────────────
function switchTab(tabId) {
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Update Links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('onclick')?.includes(`'${tabId}'`)) {
            link.classList.add('active');
        }
    });

    // Update Sections
    document.querySelectorAll('.tab-section').forEach(sec => {
        sec.classList.remove('active');
    });

    const target = document.getElementById('tab-' + tabId);
    if (target) {
        target.classList.add('active');
    }
}

// ── NAVBAR SCROLL ──────────────────────────────────────────
window.addEventListener('scroll', () => {
    const nav = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        nav.style.background = 'rgba(0, 0, 0, 0.9)';
        nav.style.height = '70px';
    } else {
        nav.style.background = 'linear-gradient(to bottom, rgba(0,0,0,0.8), transparent)';
        nav.style.height = '80px';
    }
});
