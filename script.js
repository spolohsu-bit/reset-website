// ============================================================
// RESET 官網動畫
// 1. Hero：緩慢自轉的生命之花 + 0.1Hz 呼吸明滅 + 巡行光點
// 2. 三種幾何縮圖：生命之花／麥達昶立方／室利揚陀羅
// 3. 捲動淡入
// 尊重 prefers-reduced-motion：停用旋轉與光點，保留靜態圖形
// ============================================================

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ------------------------------------------------------------
// Hero 神聖幾何
// ------------------------------------------------------------
(function heroGeometry() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let w, h, cx, cy, dpr;

    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = canvas.clientWidth;
        h = canvas.clientHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        cx = w / 2;
        cy = h / 2;
    }
    resize();
    window.addEventListener('resize', resize);

    // 生命之花：中心 1 + 內環 6 + 外環 12 = 19 圓
    function flowerCenters(r) {
        const pts = [[0, 0]];
        for (let i = 0; i < 6; i++) {
            const a = (Math.PI / 3) * i;
            pts.push([Math.cos(a) * r, Math.sin(a) * r]);
            pts.push([Math.cos(a) * r * 2, Math.sin(a) * r * 2]);
            const b = a + Math.PI / 6;
            pts.push([Math.cos(b) * r * Math.sqrt(3), Math.sin(b) * r * Math.sqrt(3)]);
        }
        return pts;
    }

    function draw(t) {
        ctx.clearRect(0, 0, w, h);

        const base = Math.min(w, h);
        const r = base * 0.11;
        // 0.1Hz 呼吸（10 秒一輪）
        const breath = reduceMotion ? 0.5 : (Math.sin(t * 2 * Math.PI / 10) + 1) / 2;
        const rotation = reduceMotion ? 0 : (t / 240) * 2 * Math.PI; // 240 秒轉一圈

        // 中央光暈
        const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, base * 0.45);
        glow.addColorStop(0, `rgba(229, 193, 93, ${0.10 + breath * 0.07})`);
        glow.addColorStop(1, 'rgba(229, 193, 93, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rotation);

        // 外圍雙圓
        ctx.strokeStyle = `rgba(229, 193, 93, ${0.14 + breath * 0.08})`;
        ctx.lineWidth = 1;
        [3.02, 3.14].forEach(k => {
            ctx.beginPath();
            ctx.arc(0, 0, r * k, 0, Math.PI * 2);
            ctx.stroke();
        });

        // 十九圓
        ctx.strokeStyle = `rgba(229, 193, 93, ${0.22 + breath * 0.16})`;
        flowerCenters(r).forEach(([x, y]) => {
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.stroke();
        });
        ctx.restore();

        // 巡行光點（呼應 app 第三階段）
        if (!reduceMotion) {
            const oa = (t / 9) * 2 * Math.PI - Math.PI / 2; // 9 秒一圈
            const orbitR = r * 3.14;
            const ox = cx + Math.cos(oa) * orbitR;
            const oy = cy + Math.sin(oa) * orbitR;
            const dot = ctx.createRadialGradient(ox, oy, 0, ox, oy, 10);
            dot.addColorStop(0, 'rgba(255, 236, 190, 0.95)');
            dot.addColorStop(0.35, 'rgba(229, 193, 93, 0.45)');
            dot.addColorStop(1, 'rgba(229, 193, 93, 0)');
            ctx.fillStyle = dot;
            ctx.beginPath();
            ctx.arc(ox, oy, 10, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    if (reduceMotion) {
        draw(0);
        window.addEventListener('resize', () => draw(0));
    } else {
        const start = performance.now();
        (function loop(now) {
            draw((now - start) / 1000);
            requestAnimationFrame(loop);
        })(start);
    }
})();

// ------------------------------------------------------------
// 三種幾何縮圖
// ------------------------------------------------------------
(function geometryThumbs() {
    const SIZE = 180;

    function setup(id) {
        const canvas = document.getElementById(id);
        if (!canvas) return null;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = SIZE * dpr;
        canvas.height = SIZE * dpr;
        const ctx = canvas.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.translate(SIZE / 2, SIZE / 2);
        return ctx;
    }

    // 生命之花（藍）
    (function () {
        const ctx = setup('geo-flower');
        if (!ctx) return;
        const r = 17;
        ctx.strokeStyle = 'rgba(120, 180, 255, 0.75)';
        ctx.lineWidth = 1;
        const pts = [[0, 0]];
        for (let i = 0; i < 6; i++) {
            const a = (Math.PI / 3) * i;
            pts.push([Math.cos(a) * r, Math.sin(a) * r]);
            pts.push([Math.cos(a) * r * 2, Math.sin(a) * r * 2]);
            const b = a + Math.PI / 6;
            pts.push([Math.cos(b) * r * Math.sqrt(3), Math.sin(b) * r * Math.sqrt(3)]);
        }
        pts.forEach(([x, y]) => {
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.stroke();
        });
        ctx.strokeStyle = 'rgba(120, 180, 255, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, r * 3.05, 0, Math.PI * 2);
        ctx.stroke();
    })();

    // 麥達昶立方（紫）：果實之花 13 圓，圓心全連線
    (function () {
        const ctx = setup('geo-metatron');
        if (!ctx) return;
        const r = 14;
        const pts = [[0, 0]];
        for (let i = 0; i < 6; i++) {
            const a = (Math.PI / 3) * i + Math.PI / 6;
            pts.push([Math.cos(a) * r * 2, Math.sin(a) * r * 2]);
            pts.push([Math.cos(a) * r * 4, Math.sin(a) * r * 4]);
        }
        ctx.strokeStyle = 'rgba(190, 140, 255, 0.28)';
        ctx.lineWidth = 0.6;
        for (let i = 0; i < pts.length; i++) {
            for (let j = i + 1; j < pts.length; j++) {
                ctx.beginPath();
                ctx.moveTo(pts[i][0], pts[i][1]);
                ctx.lineTo(pts[j][0], pts[j][1]);
                ctx.stroke();
            }
        }
        ctx.strokeStyle = 'rgba(190, 140, 255, 0.8)';
        ctx.lineWidth = 1;
        pts.forEach(([x, y]) => {
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.stroke();
        });
    })();

    // 室利揚陀羅（金）：交織三角 + 明點 + 外圍三重圓
    (function () {
        const ctx = setup('geo-sri');
        if (!ctx) return;
        const R = 62;

        function triangle(size, up, dy) {
            ctx.beginPath();
            for (let i = 0; i < 3; i++) {
                const a = (Math.PI * 2 / 3) * i + (up ? -Math.PI / 2 : Math.PI / 2);
                const x = Math.cos(a) * size;
                const y = Math.sin(a) * size + dy;
                i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.stroke();
        }

        ctx.strokeStyle = 'rgba(240, 190, 120, 0.7)';
        ctx.lineWidth = 1;
        [[R * 0.92, 4], [R * 0.72, 8], [R * 0.5, 10], [R * 0.3, 8]]
            .forEach(([s, d]) => triangle(s, true, d));
        [[R * 0.92, -4], [R * 0.74, -8], [R * 0.56, -9], [R * 0.38, -8], [R * 0.2, -5]]
            .forEach(([s, d]) => triangle(s, false, d));

        // 明點
        ctx.fillStyle = 'rgba(255, 226, 170, 0.95)';
        ctx.beginPath();
        ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
        ctx.fill();

        // 外圍三重圓
        [1.06, 1.13, 1.2].forEach((k, i) => {
            ctx.strokeStyle = `rgba(240, 190, 120, ${0.4 - i * 0.1})`;
            ctx.beginPath();
            ctx.arc(0, 0, R * k, 0, Math.PI * 2);
            ctx.stroke();
        });
    })();
})();

// ------------------------------------------------------------
// 捲動淡入
// ------------------------------------------------------------
(function scrollReveal() {
    const targets = document.querySelectorAll('.reveal');
    if (!targets.length) return;
    if (reduceMotion || !('IntersectionObserver' in window)) {
        targets.forEach(el => el.classList.add('visible'));
        return;
    }
    // 只有真的要接手動畫時才加這個標記。CSS 的 .reveal 預設是可見的，
    // 隱藏規則掛在 .js-reveal 底下——這樣 JS 沒跑（或整頁截圖）時，
    // 內容仍然看得到，不會變成首頁以下一片空白。
    document.documentElement.classList.add('js-reveal');
    const io = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.add('visible');
                io.unobserve(e.target);
            }
        });
    }, { threshold: 0.15 });
    targets.forEach(el => io.observe(el));
})();
