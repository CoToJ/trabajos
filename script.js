
const emojis = ['🌸', '🌷', '💮', '🌺', '💐'];
for( let i = 0; i < 18; i++) {
    const el = document.createElement('div');
    el.className = 'petal';
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    el.style.left = Math.random() * 100 + 'vw';
    el.style.fontSize = (0.8 + Math.random() * 1.2) + 'rem';
    el.style.animationDuration = (6 + Math.random() * 10) + 's';
    el.style.animationDelay = (Math.random() * 8) + 's';
    document.body. appendChild(el);
}


const canvas = document.getElementById('fireworks');
const ctx = canvas.getContext('2d');

function resize() {
    canvas.width =window.innerWidth;
    canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

class Particle {
    constructor(x, y, color){
        this.x = x;
        this.y = y;
        this.color = color;
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.5 + Math.random() *5;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.alpha = 1;
        this.radius = 2 + Math.random() * 3;
        this.gravity = 0.08;
        this.decay = 0.012 + Math.random() * 0.01;
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity;
        this.vx *=0.98;
        this.alpha -= this.decay
    }
    draw() {
        ctx.save();
        ctx.globalAlpha = Math.max(0, this.alpha);
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = this.color;
        ctx.fill();
        ctx.restore();
    }
}

class Rocket {
    constructor() {
        this.x = 100 +Math.random() * (canvas.width  - 200);
        this.y = canvas.height;
        this.targetY = 80 + Math.random() * (canvas.height * 0.45);
        this.speed = 6 + Math.random() * 5;
        this.vy = -this.speed;
        this.exploded = false;
        this.trail = [];
    }
    update () {
        this.trail.push ({ x: this.x, y: this.y, alpha: 0.6});
        if ( this.trail.length > 14) this.trail.shift();
        this.y += this.vy;
        if ( this.y <= this.targetY) this.exploded = true;
    }
    drawTrail() {
        this.trail.forEach((p,i) => {
            ctx.save();
            ctx.globalAlpha = p.alpha * (i / this.trail.length) * 0.5;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
            ctx.fillStyle = '#ffb0d0';
            ctx.fill();
            ctx.restore();
        });
    }
    draw() {
        if (this.exploded) return;
        this.drawTrail();
        ctx.save();
        ctx.beginPath();
        ctx.arc (this.x, this.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#ff80b0';
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#ff80b0';
        ctx.fill();
        ctx.restore();
    }
}


const palettes = [
  ['#ff6699','#ff99bb','#ffccdd','#ff3366','#ff80aa'],
  ['#ff4488','#ffaacc','#dd2266','#ffddee','#cc0044'],
  ['#ffb3cc','#ff6699','#ff0066','#ff99bb','#cc0055'],
  ['#ffd6e8','#ff80b0','#ff3380','#ffaace','#cc0066'],
  ['#ff55aa','#ff88cc','#dd0066','#ffbbdd','#aa0044'],
  ['#ffe0f0','#ff66aa','#ff1177','#ffccee','#bb0055'],
];

const particles = [];
const rockets = [];

function explode (x, y) {
    const palette = palettes [Math.floor(Math.random() * palettes.length)];
    const count = 80 + Math.floor (Math.random() * 60);
    for ( let i = 0; i < count; i++) {
        const color = palette[Math.floor(Math.random() * palette.length)];
        particles.push(new Particle(x, y, color));
    }
}

let lastRocket = 0;
const rocketInterval = 900;

function loop(ts) {
    ctx.clearRect( 0, 0, canvas.width, canvas.height);


    if (ts - lastRocket > rocketInterval) {
        rockets.push(new Rocket());
        lastRocket = ts;
    }


    for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.update();
        r.draw();
        if (r.exploded) {
            explode(r.x, r.y);
            rockets.splice(i, 1);
        }
    }


    for (let i = particles.length - 1; i >= 0; i--) {
        const p= particles[i];
        p.update();
        p.draw();
        if (p.alpha <= 0) particles.splice (i, 1);
    }

    requestAnimationFrame (loop);
}

requestAnimationFrame(loop);
