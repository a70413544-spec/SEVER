/* =============================================
   SEVER CLIENT — Landing Page Script
   ============================================= */

// ——— CONFIG ———
const CONFIG = {
    mode: 'mock',        // 'mock' | 'live'
    shopId: 'YOUR_SHOP_ID_HERE',
    price: 250,
    currency: 'RUB',
    downloadUrl: 'SeverClient_Beta_v2.zip',
    gaId: null
};

// ——— CANVAS BACKGROUND ———
const canvas = document.getElementById('bgCanvas');
const ctx = canvas.getContext('2d');
let W, H;

function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
}

resize();
window.addEventListener('resize', resize);

class Particle {
    constructor() { this.reset(true); }
    reset(init) {
        this.x = Math.random() * W;
        this.y = init ? Math.random() * H : -5;
        this.size = Math.random() * 2.5 + 0.5;
        this.speedY = Math.random() * 0.4 + 0.1;
        this.speedX = (Math.random() - 0.5) * 0.2;
        this.alpha = Math.random() * 0.4 + 0.1;
        this.hue = Math.random() > 0.5 ? 270 + Math.random() * 30 : 170 + Math.random() * 30;
        this.sat = 80 + Math.random() * 20;
        this.light = 50 + Math.random() * 20;
    }
    update() {
        this.y += this.speedY;
        this.x += this.speedX;
        if (this.y > H + 5) this.reset(false);
    }
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${this.hue}, ${this.sat}%, ${this.light}%, ${this.alpha})`;
        ctx.fill();
    }
}

const particles = Array.from({ length: 120 }, () => new Particle());

// connection lines
let mouseX = -1000, mouseY = -1000;
document.addEventListener('mousemove', e => { mouseX = e.clientX; mouseY = e.clientY; });

function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
            const b = particles[j];
            const dx = a.x - b.x, dy = a.y - b.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 180) {
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                const alpha = (1 - dist / 180) * 0.12;
                ctx.strokeStyle = `hsla(270, 80%, 60%, ${alpha})`;
                ctx.lineWidth = 0.4;
                ctx.stroke();
            }
        }
        // mouse connection
        const dx = a.x - mouseX, dy = a.y - mouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 300) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(mouseX, mouseY);
            const alpha = (1 - dist / 300) * 0.06;
            ctx.strokeStyle = `hsla(180, 100%, 60%, ${alpha})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
        }
    }
}

function animateBg() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    drawConnections();
    requestAnimationFrame(animateBg);
}

animateBg();

// ——— SCROLL REVEAL ———
const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, { threshold: 0.15 });

document.querySelectorAll('.f-card').forEach(el => observer.observe(el));

// ——— FAQ ACCORDION ———
document.querySelectorAll('.faq-item').forEach(item => {
    item.addEventListener('click', () => {
        item.classList.toggle('open');
    });
});

// ——— MOCK PAYMENT ———
const mockBtn = document.getElementById('mockPayBtn');
const statusEl = document.getElementById('paymentStatus');
const downloadSection = document.getElementById('downloadSection');

mockBtn.addEventListener('click', async () => {
    mockBtn.disabled = true;
    mockBtn.textContent = '⏳ Обработка...';
    statusEl.textContent = '';
    statusEl.style.color = '#8866aa';

    await new Promise(r => setTimeout(r, 1500 + Math.random() * 1000));

    if (CONFIG.mode === 'mock') {
        onPaymentSuccess();
    } else {
        // Live YooKassa
        try {
            const resp = await fetch('/api/create-payment', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ amount: CONFIG.price, currency: CONFIG.currency })
            });
            const data = await resp.json();
            if (data.confirmation_url) {
                window.location.href = data.confirmation_url;
            } else {
                throw new Error('No confirmation URL');
            }
        } catch (err) {
            statusEl.textContent = '❌ Ошибка оплаты. Попробуйте снова.';
            statusEl.style.color = '#ff4444';
            mockBtn.disabled = false;
            mockBtn.innerHTML = '<span class="btn-icon">💰</span> Оплатить 250 ₽ <span class="btn-badge">MOCK</span>';
        }
    }
});

function onPaymentSuccess() {
    statusEl.textContent = '✅ Оплата прошла успешно!';
    statusEl.style.color = '#39ff14';
    mockBtn.style.display = 'none';

    downloadSection.classList.remove('hidden');
    downloadSection.style.animation = 'none';
    void downloadSection.offsetHeight; // reflow
    downloadSection.style.animation = 'fadeIn 0.6s ease forwards';

    // trigger download
    const link = document.createElement('a');
    link.href = CONFIG.downloadUrl;
    link.download = '';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // increment counter
    updateDownloadCounter();
}

function updateDownloadCounter() {
    let count = parseInt(localStorage.getItem('sever_download_count') || '0');
    count++;
    localStorage.setItem('sever_download_count', count.toString());
    const counter = document.getElementById('downloadCounter');
    if (counter) {
        const decl = count === 1 ? 'скачивание' : 'скачиваний';
        counter.textContent = `${count} ${decl}`;
    }
}

// init counter
const savedCount = parseInt(localStorage.getItem('sever_download_count') || '0');
const counterEl = document.getElementById('downloadCounter');
if (counterEl) {
    const decl = savedCount === 1 ? 'скачивание' : 'скачиваний';
    counterEl.textContent = `${savedCount} ${decl}`;
}

// ——— YooKassa Widget (placeholder) ———
if (CONFIG.mode === 'live' && CONFIG.shopId !== 'YOUR_SHOP_ID_HERE') {
    const widget = document.getElementById('paymentWidget');
    if (widget) {
        const script = document.createElement('script');
        script.src = 'https://yookassa.ru/checkout-widget/v1/checkout-widget.js';
        script.onload = () => {
            const checkout = new YooKassa.CheckoutWidget({
                shopId: CONFIG.shopId,
                amount: CONFIG.price,
                currency: CONFIG.currency
            });
            checkout.on('success', () => onPaymentSuccess());
            checkout.render('paymentWidget');
            document.getElementById('mockPayBtn').style.display = 'none';
        };
        document.body.appendChild(script);
    }
}

// ——— KEYBOARD SHORTCUTS ———
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        const openFaq = document.querySelector('.faq-item.open');
        if (openFaq) openFaq.classList.remove('open');
    }
});

// ——— ADD FADE IN ANIMATION ———
const styleSheet = document.createElement('style');
styleSheet.textContent = `
@keyframes fadeIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
}
`;
document.head.appendChild(styleSheet);

console.log('SEVER CLIENT Landing — Loaded');
