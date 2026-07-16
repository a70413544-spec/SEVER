// ============================================================
// SEVER CLIENT — Cyberpunk Landing Page
// YooKassa (ЮKassa) mock-виджет + анимации
// ============================================================

(function () {
    'use strict';

    // ---------- CONFIG ----------
    const CONFIG = {
        // Режим: 'mock' — тестовый, 'live' — боевой ЮKassa
        mode: 'mock',

        // ЮKassa ShopID (замени на боевой при переходе в live)
        shopId: 'YOUR_SHOP_ID_HERE',

        // Сумма покупки
        amount: 250.00,
        currency: 'RUB',

        // Путь к ZIP-архиву для скачивания
        downloadUrl: 'SeverClient_Beta_v2.zip'
    };

    // ---------- DOM refs ----------
    const mockPayBtn = document.getElementById('mockPayBtn');
    const paymentStatus = document.getElementById('paymentStatus');
    const downloadSection = document.getElementById('downloadSection');
    const paymentWidget = document.getElementById('paymentWidget');

    // ---------- Анимация фона (Canvas) ----------
    const canvas = document.getElementById('bgCanvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animId = null;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    class Particle {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.3;
            this.vy = (Math.random() - 0.5) * 0.3 - 0.05;
            this.size = 1 + Math.random() * 2;
            this.alpha = 0.3 + Math.random() * 0.5;
            this.color = Math.random() > 0.5 ? '#aa00ff' : '#00ffe1';
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            this.alpha -= 0.002;
            if (this.alpha <= 0 || this.x < -10 || this.x > canvas.width + 10 || this.y < -10 || this.y > canvas.height + 10) {
                this.reset();
            }
        }
        draw() {
            ctx.globalAlpha = this.alpha;
            ctx.fillStyle = this.color;
            ctx.shadowBlur = 8;
            ctx.shadowColor = this.color;
            ctx.fillRect(this.x, this.y, this.size, this.size);
            ctx.shadowBlur = 0;
        }
    }

    function initParticles(count) {
        particles = [];
        for (let i = 0; i < count; i++) particles.push(new Particle());
    }

    function drawGradient() {
        const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        grad.addColorStop(0, '#060010');
        grad.addColorStop(1, '#0d0020');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Цветные блики
        const t = Date.now() / 3000;
        for (let i = 0; i < 3; i++) {
            const phase = t + i * 2.094;
            const x = canvas.width * (0.5 + 0.5 * Math.sin(phase));
            const a1 = 0.06 + 0.04 * Math.sin(phase * 1.3);
            const grad2 = ctx.createRadialGradient(x, canvas.height / 2, 0, x, canvas.height / 2, 300);
            grad2.addColorStop(0, `rgba(102,0,170,${a1})`);
            grad2.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad2;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawGradient();

        // Сканлайны
        ctx.fillStyle = 'rgba(255,255,255,0.02)';
        for (let i = 0; i < canvas.height; i += 3) {
            ctx.fillRect(0, i, canvas.width, 1);
        }

        particles.forEach(p => { p.update(); p.draw(); });
        ctx.globalAlpha = 1;

        animId = requestAnimationFrame(animate);
    }

    // ---------- Mock Payment Handler ----------
    function handleMockPayment() {
        paymentStatus.textContent = '⏳ Обработка платежа...';
        paymentStatus.style.color = '#ffaa00';

        // Имитация задержки оплаты
        setTimeout(function () {
            onPaymentSuccess({
                status: 'succeeded',
                payment_id: 'mock_' + Date.now(),
                amount: { value: CONFIG.amount, currency: CONFIG.currency }
            });
        }, 1500);
    }

    // ---------- YooKassa Widget (live mode) ----------
    function initYooKassaWidget() {
        if (CONFIG.mode !== 'live') return;

        // ЮKassa Checkout Widget SDK
        var script = document.createElement('script');
        script.src = 'https://yookassa.ru/checkout-widget/v1/checkout-widget.js';
        script.onload = function () {
            if (typeof YooKassa === 'undefined') return;

            var widget = new YooKassa.Checkout.Widget({
                shopId: CONFIG.shopId,
                amount: CONFIG.amount,
                currency: CONFIG.currency,
                description: 'SEVER CLIENT v2.0 Beta — лицензия',
                callback: function (result) {
                    if (result.success) {
                        // После редиректа проверяем статус платежа
                        checkPaymentStatus(result.payment_id);
                    }
                }
            });

            widget.render('paymentWidget');
        };
        document.head.appendChild(script);
    }

    // ---------- Check payment status (live mode) ----------
    function checkPaymentStatus(paymentId) {
        // В реальном приложении здесь был бы запрос к вашему бэкенду,
        // который проверяет статус через ЮKassa API
        paymentStatus.textContent = '⏳ Проверка статуса платежа...';
        paymentStatus.style.color = '#ffaa00';

        // Mock-проверка (заменить на реальный API-запрос)
        setTimeout(function () {
            onPaymentSuccess({
                status: 'succeeded',
                payment_id: paymentId,
                amount: { value: CONFIG.amount, currency: CONFIG.currency }
            });
        }, 1000);
    }

    // ---------- SUCCESS: выдача файла ----------
    function onPaymentSuccess(data) {
        console.log('[SEVER] Payment success:', data);

        paymentStatus.textContent = '✓ Платёж успешно проведён! (' + data.amount.value + ' ' + data.amount.currency + ')';
        paymentStatus.style.color = '#39ff14';

        if (mockPayBtn) mockPayBtn.style.display = 'none';

        // Показываем кнопку скачивания
        downloadSection.classList.remove('hidden');

        // Автоматический старт скачивания через 1 сек
        setTimeout(function () {
            var link = document.createElement('a');
            link.href = CONFIG.downloadUrl;
            link.download = 'SeverClient_Beta_v2.zip';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }, 1000);
    }

    // ---------- Init ----------
    function init() {
        resizeCanvas();
        initParticles(30);
        animate();

        window.addEventListener('resize', function () {
            resizeCanvas();
            initParticles(30);
        });

        // Mock payment button
        if (mockPayBtn) {
            mockPayBtn.addEventListener('click', handleMockPayment);
        }

        // Smooth scroll для якорных ссылок
        document.querySelectorAll('a[href^="#"]').forEach(function (a) {
            a.addEventListener('click', function (e) {
                var target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });

        // Инициализация ЮKassa (только в live-режиме)
        initYooKassaWidget();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
