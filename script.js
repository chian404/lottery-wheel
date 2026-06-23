// ==================== تنظیمات ====================

// اینجا اسامی شرکت‌کنندگان را وارد کنید (به‌صورت دستی یا از سرور)
let participants = ["علی رضایی", "سارا کریمی", "محمد نوری", "زهرا احمدی", "رضا محمدی", "نگار حسینی"];

let eliminated = [];
let isSpinning = false;
let currentAngle = 0;
let ctx;
let canvas;
let winner = '';

// ==================== کشیدن گردونه ====================

function drawWheel() {
    canvas = document.getElementById('wheelCanvas');
    ctx = canvas.getContext('2d');
    
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(canvas.width, canvas.height) / 2 - 10;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (participants.length === 0) {
        ctx.fillStyle = '#ecf0f1';
        ctx.font = '20px Tahoma';
        ctx.textAlign = 'center';
        ctx.fillText('هیچ شرکت‌کننده‌ای وجود ندارد', centerX, centerY);
        return;
    }
    
    const sliceAngle = (2 * Math.PI) / participants.length;
    
    participants.forEach((name, index) => {
        const startAngle = currentAngle + index * sliceAngle;
        const endAngle = startAngle + sliceAngle;
        
        // رنگ‌بندی
        const hue = (index * 360 / participants.length) % 360;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.closePath();
        ctx.fillStyle = `hsl(${hue}, 70%, 60%)`;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // نوشتن نام
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(startAngle + sliceAngle / 2);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fff';
        ctx.font = '14px Tahoma';
        ctx.shadowColor = 'rgba(0,0,0,0.5)';
        ctx.shadowBlur = 5;
        ctx.fillText(name, radius * 0.7, 5);
        ctx.restore();
    });
    
    // دایره وسط
    ctx.beginPath();
    ctx.arc(centerX, centerY, 30, 0, 2 * Math.PI);
    ctx.fillStyle = '#f1c40f';
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // فلش بالا
    ctx.beginPath();
    ctx.moveTo(centerX, 10);
    ctx.lineTo(centerX - 15, 25);
    ctx.lineTo(centerX + 15, 25);
    ctx.closePath();
    ctx.fillStyle = '#e74c3c';
    ctx.fill();
}

// ==================== چرخاندن گردونه ====================

function spinWheel() {
    if (isSpinning || participants.length === 0) return;
    if (eliminated.length >= participants.length) {
        alert('همه شرکت‌کنندگان حذف شدند!');
        return;
    }
    
    isSpinning = true;
    document.getElementById('spinBtn').disabled = true;
    
    // انتخاب یک نفر برای حذف (از بین کسانی که حذف نشده‌اند)
    const available = participants.filter(p => !eliminated.includes(p));
    const randomIndex = Math.floor(Math.random() * available.length);
    const selected = available[randomIndex];
    
    // محاسبه زاویه هدف
    const targetIndex = participants.indexOf(selected);
    const sliceAngle = (2 * Math.PI) / participants.length;
    const targetAngle = targetIndex * sliceAngle + sliceAngle / 2;
    
    const spins = 5 + Math.floor(Math.random() * 5);
    const totalRotation = spins * 2 * Math.PI + targetAngle - (currentAngle % (2 * Math.PI));
    const finalAngle = currentAngle + totalRotation;
    
    let startTime = performance.now();
    const duration = 3000;
    
    function animate(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        
        currentAngle = currentAngle + totalRotation * ease;
        drawWheel();
        
        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            currentAngle = finalAngle % (2 * Math.PI);
            drawWheel();
            
            // ثبت حذف‌شده
            eliminated.push(selected);
            document.getElementById('eliminated').textContent = `❌ خارج‌شدگان: ${eliminated.join('، ')}`;
            
            // بررسی برنده
            if (eliminated.length === participants.length) {
                winner = eliminated[eliminated.length - 1];
                showWinner(winner);
            } else {
                isSpinning = false;
                document.getElementById('spinBtn').disabled = false;
                document.getElementById('spinBtn').textContent = `🔄 چرخاندن (${participants.length - eliminated.length} نفر باقی‌مانده)`;
            }
        }
    }
    
    requestAnimationFrame(animate);
}

// ==================== نمایش برنده ====================

function showWinner(winner) {
    const winnerDiv = document.getElementById('winner');
    const winnerName = document.getElementById('winnerName');
    winnerName.textContent = winner;
    winnerDiv.style.display = 'block';
    
    // آتش‌بازی
    createFireworks();
    
    document.getElementById('spinBtn').textContent = '✅ قرعه‌کشی تمام شد';
    document.getElementById('spinBtn').disabled = true;
}

// ==================== آتش‌بازی ====================

function createFireworks() {
    const container = document.createElement('div');
    container.className = 'firework';
    document.body.appendChild(container);
    
    const colors = ['#e74c3c', '#f1c40f', '#2ecc71', '#3498db', '#9b59b6', '#e67e22'];
    
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.className = 'firework-particle';
        
        const angle = Math.random() * 2 * Math.PI;
        const distance = 100 + Math.random() * 200;
        const x = Math.cos(angle) * distance;
        const y = Math.sin(angle) * distance;
        
        particle.style.setProperty('--tx', `${x}px`);
        particle.style.setProperty('--ty', `${y}px`);
        particle.style.background = colors[Math.floor(Math.random() * colors.length)];
        particle.style.left = '50%';
        particle.style.top = '50%';
        particle.style.width = `${5 + Math.random() * 10}px`;
        particle.style.height = `${5 + Math.random() * 10}px`;
        particle.style.animationDelay = `${Math.random() * 0.5}s`;
        
        container.appendChild(particle);
    }
    
    setTimeout(() => {
        container.remove();
    }, 3000);
}

// ==================== بازنشانی ====================

function resetWheel() {
    eliminated = [];
    winner = '';
    document.getElementById('winner').style.display = 'none';
    document.getElementById('eliminated').textContent = '❌ خارج‌شدگان: ';
    document.getElementById('spinBtn').textContent = '🔄 چرخاندن گردونه';
    document.getElementById('spinBtn').disabled = false;
    isSpinning = false;
    drawWheel();
}

// ==================== راه‌اندازی ====================

document.addEventListener('DOMContentLoaded', () => {
    drawWheel();
    document.getElementById('participantCount').textContent = `👥 شرکت‌کنندگان: ${participants.length} نفر`;
});
