const canvas = document.getElementById('sacred-canvas');
const ctx = canvas.getContext('2d');

let width, height;
let centerX, centerY;
let time = 0;

// 滑鼠互動
let mouseX = 0;
let mouseY = 0;
let targetX = 0;
let targetY = 0;

// 初始化
function init() {
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX - centerX) * 0.05;
        mouseY = (e.clientY - centerY) * 0.05;
    });
    animate();
}

function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    centerX = width / 2;
    centerY = height / 2;
}

// 繪製六重對稱碎形
function drawFractal(x, y, radius, depth, rotation) {
    if (depth <= 0 || radius < 5) return;

    const angleStep = (Math.PI * 2) / 6;
    
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
        const theta = i * angleStep + rotation;
        // 稍微扭曲形狀，創造有機感
        const r = radius * (0.9 + 0.1 * Math.sin(theta * 3 + time));
        const px = x + Math.cos(theta) * r;
        const py = y + Math.sin(theta) * r;
        
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.closePath();
    
    // 根據深度調整線條
    ctx.lineWidth = depth * 0.5;
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.1 * depth})`;
    ctx.stroke();

    // 遞迴
    const nextRadius = radius * 0.5;
    const nextRotation = rotation + time * 0.2;
    
    if (depth > 1) {
        for (let i = 0; i < 6; i++) {
            const theta = i * angleStep + rotation;
            const childX = x + Math.cos(theta) * radius;
            const childY = y + Math.sin(theta) * radius;
            
            drawFractal(childX, childY, nextRadius, depth - 1, nextRotation);
        }
    }
}

// 繪製背景光塵
const particles = Array.from({ length: 50 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    size: Math.random() * 2,
    speed: Math.random() * 0.5 + 0.1,
    offset: Math.random() * Math.PI * 2
}));

function drawParticles() {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    particles.forEach(p => {
        p.y -= p.speed;
        if (p.y < 0) p.y = height;
        
        const alpha = 0.2 + 0.3 * Math.sin(time * 2 + p.offset);
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    });
    ctx.globalAlpha = 1.0;
}

function animate() {
    // 柔和的拖影效果
    ctx.fillStyle = 'rgba(5, 5, 5, 0.1)'; // 與背景色一致，帶透明度
    ctx.fillRect(0, 0, width, height);

    time += 0.005;
    
    // 平滑滑鼠跟隨
    targetX += (mouseX - targetX) * 0.05;
    targetY += (mouseY - targetY) * 0.05;

    // 呼吸頻率 (0.1Hz)
    const breath = Math.sin(time * 2) * 0.1 + 1.0; 
    const baseRadius = Math.min(width, height) * 0.15 * breath;

    // 繪製
    ctx.save();
    ctx.translate(centerX + targetX, centerY + targetY);
    
    // 加強發光效果
    ctx.shadowBlur = 20;
    ctx.shadowColor = "rgba(212, 175, 55, 0.3)"; // 金色光暈
    
    // 繪製多層碎形
    drawFractal(0, 0, baseRadius, 4, time * 0.1);
    
    ctx.restore();
    
    drawParticles();

    requestAnimationFrame(animate);
}

init();
