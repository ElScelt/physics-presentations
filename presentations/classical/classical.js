/**
 * Classical Mechanics - Interactive Simulations
 */

class ClassicalPresentationController {
  constructor() {
    this.slides = document.querySelectorAll('.slide');
    this.currentSlide = 0;
    this.totalSlides = this.slides.length;
    this.init();
  }
  
  init() {
    this.createProgressDots();
    this.bindEvents();
    this.updateUI();
    requestAnimationFrame(() => {
      this.initSimulations();
      this.activateCurrentSlide();
    });
  }
  
  createProgressDots() {
    const container = document.getElementById('progress-dots');
    if (!container) return;
    for (let i = 0; i < this.totalSlides; i++) {
      const dot = document.createElement('button');
      dot.className = 'progress-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
      dot.addEventListener('click', () => this.goToSlide(i));
      container.appendChild(dot);
    }
  }
  
  bindEvents() {
    document.addEventListener('keydown', (e) => {
      switch(e.key) {
        case 'ArrowRight': case 'ArrowDown': e.preventDefault(); this.nextSlide(); break;
        case 'ArrowLeft': case 'ArrowUp': e.preventDefault(); this.prevSlide(); break;
        case ' ': e.preventDefault(); window.simulationManager?.toggle(); break;
        case 'r': case 'R': window.simulationManager?.resetCurrent(); break;
      }
    });
    document.getElementById('btn-next')?.addEventListener('click', () => this.nextSlide());
    document.getElementById('btn-prev')?.addEventListener('click', () => this.prevSlide());
  }
  
  nextSlide() { if (this.currentSlide < this.totalSlides - 1) this.goToSlide(this.currentSlide + 1); }
  prevSlide() { if (this.currentSlide > 0) this.goToSlide(this.currentSlide - 1); }
  
  goToSlide(index) {
    if (index === this.currentSlide || index < 0 || index >= this.totalSlides) return;
    this.slides.forEach((slide, i) => {
      slide.classList.remove('active', 'prev');
      if (i < index) slide.classList.add('prev');
    });
    this.slides[index].classList.add('active');
    this.currentSlide = index;
    this.updateUI();
    this.activateCurrentSlide();
  }
  
  updateUI() {
    const currentEl = document.getElementById('current-slide');
    const totalEl = document.getElementById('total-slides');
    if (currentEl) currentEl.textContent = this.currentSlide + 1;
    if (totalEl) totalEl.textContent = this.totalSlides;
    
    const dots = document.querySelectorAll('.progress-dot');
    dots.forEach((dot, i) => {
      dot.classList.remove('active', 'completed');
      if (i === this.currentSlide) dot.classList.add('active');
      else if (i < this.currentSlide) dot.classList.add('completed');
    });
    
    const prevBtn = document.getElementById('btn-prev');
    const nextBtn = document.getElementById('btn-next');
    if (prevBtn) prevBtn.disabled = this.currentSlide === 0;
    if (nextBtn) nextBtn.disabled = this.currentSlide === this.totalSlides - 1;
  }
  
  activateCurrentSlide() {
    window.simulationManager?.activate(this.currentSlide + 1);
  }
  
  initSimulations() {
    const sims = {
      2: new ProjectileSimulation(),
      3: new PendulumSimulation(),
      4: new SpringSimulation(),
      5: new CollisionSimulation(),
      6: new FrictionSimulation(),
      7: new CircularMotionSimulation(),
      8: new EnergyConservationSimulation()
    };
    Object.entries(sims).forEach(([id, sim]) => {
      window.simulationManager.register(parseInt(id), sim);
    });
  }
}

// Projectile Motion Simulation
class ProjectileSimulation extends Simulation {
  constructor() {
    super('canvas-projectile');
    this.angle = 45;
    this.velocity = 50;
    this.projectile = null;
    this.trail = [];
  }
  
  bindControls() {
    this.bindSlider('ctrl-angle', 'val-angle', v => this.angle = v);
    this.bindSlider('ctrl-velocity', 'val-velocity', v => this.velocity = v);
    document.getElementById('btn-fire')?.addEventListener('click', () => this.launch());
  }
  
  bindSlider(id, valId, cb) {
    const slider = document.getElementById(id);
    const val = document.getElementById(valId);
    if (slider) {
      slider.addEventListener('input', e => {
        cb(parseFloat(e.target.value));
        if (val) val.textContent = e.target.value;
      });
    }
  }
  
  launch() {
    const rad = this.angle * Math.PI / 180;
    const scale = 2;
    this.projectile = {
      x: 50,
      y: this.height - 50,
      vx: this.velocity * Math.cos(rad) * scale,
      vy: -this.velocity * Math.sin(rad) * scale
    };
    this.trail = [];
  }
  
  onReset() {
    this.projectile = null;
    this.trail = [];
  }
  
  update(dt) {
    if (!this.projectile) return;
    
    const g = 400; // Gravity
    this.projectile.vy += g * dt;
    this.projectile.x += this.projectile.vx * dt;
    this.projectile.y += this.projectile.vy * dt;
    
    this.trail.push({ x: this.projectile.x, y: this.projectile.y });
    if (this.trail.length > 500) this.trail.shift();
    
    // Ground collision
    if (this.projectile.y > this.height - 30) {
      this.projectile.y = this.height - 30;
      this.projectile.vy = 0;
      this.projectile.vx = 0;
    }
    
    // Out of bounds
    if (this.projectile.x > this.width + 50) {
      this.projectile = null;
    }
  }
  
  draw() {
    const { ctx, width, height, projectile, trail, angle, velocity } = this;
    
    // Ground
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, height - 30, width, 30);
    
    // Launch platform
    ctx.fillStyle = '#475569';
    ctx.fillRect(30, height - 50, 40, 20);
    
    // Launch angle indicator
    const rad = angle * Math.PI / 180;
    const indicatorLen = 60;
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.5)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(50, height - 50);
    ctx.lineTo(50 + indicatorLen * Math.cos(-rad), height - 50 + indicatorLen * Math.sin(-rad));
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Trail
    if (trail.length > 1) {
      ctx.beginPath();
      ctx.moveTo(trail[0].x, trail[0].y);
      trail.forEach(p => ctx.lineTo(p.x, p.y));
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    
    // Projectile
    if (projectile) {
      ctx.beginPath();
      ctx.arc(projectile.x, projectile.y, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#f59e0b';
      ctx.fill();
      
      // Velocity vector
      const vScale = 0.15;
      DrawUtils.arrow(ctx, projectile.x, projectile.y,
        projectile.x + projectile.vx * vScale,
        projectile.y + projectile.vy * vScale,
        '#22c55e', 6);
    }
    
    // Info
    ctx.fillStyle = '#64748b';
    ctx.font = '10px JetBrains Mono';
    if (trail.length > 0) {
      const maxHeight = Math.min(...trail.map(p => p.y));
      const range = trail[trail.length - 1].x - 50;
      ctx.fillText(`Range: ${Math.round(range)}px  Max Height: ${Math.round(height - 50 - maxHeight)}px`, 10, 20);
    }
  }
}

// Pendulum Simulation
class PendulumSimulation extends Simulation {
  constructor() {
    super('canvas-pendulum');
    this.length = 150;
    this.initAngle = 30;
    this.angle = 0;
    this.angularVel = 0;
  }
  
  bindControls() {
    this.bindSlider('ctrl-length', 'val-length', v => { this.length = v; this.reset(); });
    this.bindSlider('ctrl-initangle', 'val-initangle', v => { this.initAngle = v; this.reset(); });
  }
  
  bindSlider(id, valId, cb) {
    const slider = document.getElementById(id);
    const val = document.getElementById(valId);
    if (slider) {
      slider.addEventListener('input', e => {
        cb(parseFloat(e.target.value));
        if (val) val.textContent = e.target.value;
      });
    }
  }
  
  onReset() {
    this.angle = this.initAngle * Math.PI / 180;
    this.angularVel = 0;
  }
  
  update(dt) {
    const g = 500;
    const L = this.length;
    
    // Angular acceleration: alpha = -g/L * sin(theta)
    const angularAcc = -(g / L) * Math.sin(this.angle);
    this.angularVel += angularAcc * dt;
    this.angularVel *= 0.999; // Small damping
    this.angle += this.angularVel * dt;
  }
  
  draw() {
    const { ctx, width, height, length, angle, angularVel } = this;
    const pivotX = width / 2;
    const pivotY = 50;
    
    // Pendulum position
    const bobX = pivotX + length * Math.sin(angle);
    const bobY = pivotY + length * Math.cos(angle);
    
    // Pivot
    ctx.beginPath();
    ctx.arc(pivotX, pivotY, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#475569';
    ctx.fill();
    
    // String
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(bobX, bobY);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Bob
    ctx.beginPath();
    ctx.arc(bobX, bobY, 20, 0, Math.PI * 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
    
    // Velocity indicator
    const vScale = 30;
    const vx = length * Math.cos(angle) * angularVel * vScale / 100;
    const vy = -length * Math.sin(angle) * angularVel * vScale / 100;
    if (Math.abs(angularVel) > 0.01) {
      DrawUtils.arrow(ctx, bobX, bobY, bobX + vx, bobY + vy, '#22c55e', 6);
    }
    
    // Energy bars
    const maxEnergy = 500 * length * (1 - Math.cos(this.initAngle * Math.PI / 180));
    const PE = 500 * length * (1 - Math.cos(angle));
    const KE = 0.5 * length * length * angularVel * angularVel;
    
    const barWidth = 80;
    const barHeight = 10;
    const barX = 20;
    
    // PE bar
    ctx.fillStyle = '#334155';
    ctx.fillRect(barX, height - 60, barWidth, barHeight);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(barX, height - 60, barWidth * Math.min(1, PE / maxEnergy), barHeight);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '10px Inter';
    ctx.fillText('PE', barX, height - 65);
    
    // KE bar
    ctx.fillStyle = '#334155';
    ctx.fillRect(barX, height - 40, barWidth, barHeight);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(barX, height - 40, barWidth * Math.min(1, KE / maxEnergy), barHeight);
    ctx.fillText('KE', barX, height - 45);
    
    // Period display
    const period = 2 * Math.PI * Math.sqrt(length / 500);
    ctx.fillStyle = '#64748b';
    ctx.font = '11px JetBrains Mono';
    ctx.fillText(`T = ${period.toFixed(2)}s`, width - 80, 30);
  }
}

// Spring-Mass Simulation
class SpringSimulation extends Simulation {
  constructor() {
    super('canvas-spring');
    this.k = 50;
    this.mass = 5;
    this.x = 0;
    this.v = 0;
    this.equilibrium = 0;
  }
  
  bindControls() {
    this.bindSlider('ctrl-k', 'val-k', v => this.k = v);
    this.bindSlider('ctrl-mass', 'val-mass', v => this.mass = v);
  }
  
  bindSlider(id, valId, cb) {
    const slider = document.getElementById(id);
    const val = document.getElementById(valId);
    if (slider) {
      slider.addEventListener('input', e => {
        cb(parseFloat(e.target.value));
        if (val) val.textContent = e.target.value;
      });
    }
  }
  
  onResize() {
    this.equilibrium = this.width / 2;
    this.x = 100;
    this.v = 0;
  }
  
  onReset() {
    this.x = 100;
    this.v = 0;
  }
  
  update(dt) {
    // F = -kx, a = F/m = -kx/m
    const a = -this.k * this.x / this.mass;
    this.v += a * dt * 2;
    this.v *= 0.998; // Damping
    this.x += this.v * dt * 60;
  }
  
  draw() {
    const { ctx, width, height, k, mass, x, v, equilibrium } = this;
    const cy = height / 2;
    const wallX = 50;
    const massX = equilibrium + x;
    const massSize = 20 + mass * 2;
    
    // Wall
    ctx.fillStyle = '#475569';
    ctx.fillRect(wallX - 10, cy - 60, 10, 120);
    
    // Spring (zigzag)
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wallX, cy);
    
    const springStart = wallX;
    const springEnd = massX - massSize / 2;
    const coils = 12;
    const coilWidth = (springEnd - springStart) / coils;
    const coilHeight = 20;
    
    for (let i = 0; i < coils; i++) {
      const px = springStart + (i + 0.25) * coilWidth;
      const py = cy + (i % 2 === 0 ? coilHeight : -coilHeight);
      ctx.lineTo(px, py);
    }
    ctx.lineTo(springEnd, cy);
    ctx.stroke();
    
    // Mass
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(massX - massSize / 2, cy - massSize / 2, massSize, massSize);
    
    // Equilibrium line
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(equilibrium, cy - 80);
    ctx.lineTo(equilibrium, cy + 80);
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Force arrow
    const forceScale = 0.5;
    const force = -k * x * forceScale;
    if (Math.abs(force) > 1) {
      DrawUtils.arrow(ctx, massX, cy, massX + force, cy, '#ef4444', 8);
    }
    
    // Displacement indicator
    ctx.fillStyle = '#64748b';
    ctx.font = '10px JetBrains Mono';
    ctx.fillText(`x = ${x.toFixed(1)}`, massX - 20, cy + massSize / 2 + 20);
    
    // Period
    const period = 2 * Math.PI * Math.sqrt(mass / k);
    ctx.fillText(`T = ${period.toFixed(2)}s`, width - 80, 30);
    
    // Energy bar
    const E = 0.5 * k * x * x + 0.5 * mass * v * v;
    const PE = 0.5 * k * x * x;
    const KE = 0.5 * mass * v * v;
    const maxE = 0.5 * k * 100 * 100;
    
    const barW = 100;
    ctx.fillStyle = '#334155';
    ctx.fillRect(width - 120, height - 40, barW, 15);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(width - 120, height - 40, barW * PE / maxE, 15);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(width - 120 + barW * PE / maxE, height - 40, barW * KE / maxE, 15);
  }
}

// Collision Simulation
class CollisionSimulation extends Simulation {
  constructor() {
    super('canvas-collision');
    this.ratio = 1;
    this.ball1 = null;
    this.ball2 = null;
    this.phase = 'ready';
  }
  
  bindControls() {
    this.bindSlider('ctrl-ratio', 'val-ratio', v => { this.ratio = v; this.setupBalls(); });
    document.getElementById('btn-collide')?.addEventListener('click', () => this.startCollision());
  }
  
  bindSlider(id, valId, cb) {
    const slider = document.getElementById(id);
    const val = document.getElementById(valId);
    if (slider) {
      slider.addEventListener('input', e => {
        cb(parseFloat(e.target.value));
        if (val) val.textContent = e.target.value;
      });
    }
  }
  
  onResize() {
    this.setupBalls();
  }
  
  onReset() {
    this.setupBalls();
  }
  
  setupBalls() {
    const cy = this.height / 2;
    const r1 = 25;
    const r2 = 25 * Math.sqrt(this.ratio);
    
    this.ball1 = { x: 150, y: cy, vx: 0, m: 1, r: r1 };
    this.ball2 = { x: this.width - 150, y: cy, vx: 0, m: this.ratio, r: r2 };
    this.phase = 'ready';
  }
  
  startCollision() {
    if (!this.ball1) this.setupBalls();
    this.ball1.vx = 200;
    this.ball2.vx = -100;
    this.phase = 'moving';
  }
  
  update(dt) {
    if (!this.ball1 || !this.ball2 || this.phase === 'ready') return;
    
    // Check collision
    const dist = Math.abs(this.ball1.x - this.ball2.x);
    if (dist < this.ball1.r + this.ball2.r && this.phase === 'moving') {
      // Elastic collision formulas
      const m1 = this.ball1.m, m2 = this.ball2.m;
      const v1 = this.ball1.vx, v2 = this.ball2.vx;
      
      this.ball1.vx = ((m1 - m2) * v1 + 2 * m2 * v2) / (m1 + m2);
      this.ball2.vx = ((m2 - m1) * v2 + 2 * m1 * v1) / (m1 + m2);
      this.phase = 'collided';
    }
    
    this.ball1.x += this.ball1.vx * dt;
    this.ball2.x += this.ball2.vx * dt;
    
    // Boundary bounce
    if (this.ball1.x < this.ball1.r) { this.ball1.x = this.ball1.r; this.ball1.vx *= -1; }
    if (this.ball1.x > this.width - this.ball1.r) { this.ball1.x = this.width - this.ball1.r; this.ball1.vx *= -1; }
    if (this.ball2.x < this.ball2.r) { this.ball2.x = this.ball2.r; this.ball2.vx *= -1; }
    if (this.ball2.x > this.width - this.ball2.r) { this.ball2.x = this.width - this.ball2.r; this.ball2.vx *= -1; }
  }
  
  draw() {
    const { ctx, width, height, ball1, ball2, ratio } = this;
    if (!ball1 || !ball2) return;
    
    const cy = height / 2;
    
    // Track
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, cy - 5, width, 10);
    
    // Ball 1
    ctx.beginPath();
    ctx.arc(ball1.x, ball1.y, ball1.r, 0, Math.PI * 2);
    ctx.fillStyle = '#3b82f6';
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '12px Inter';
    ctx.textAlign = 'center';
    ctx.fillText('m', ball1.x, ball1.y + 4);
    
    // Ball 2
    ctx.beginPath();
    ctx.arc(ball2.x, ball2.y, ball2.r, 0, Math.PI * 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText(`${ratio}m`, ball2.x, ball2.y + 4);
    
    ctx.textAlign = 'left';
    
    // Velocity arrows
    const vScale = 0.2;
    if (Math.abs(ball1.vx) > 1) {
      DrawUtils.arrow(ctx, ball1.x, ball1.y - ball1.r - 15,
        ball1.x + ball1.vx * vScale, ball1.y - ball1.r - 15, '#22c55e', 6);
    }
    if (Math.abs(ball2.vx) > 1) {
      DrawUtils.arrow(ctx, ball2.x, ball2.y - ball2.r - 15,
        ball2.x + ball2.vx * vScale, ball2.y - ball2.r - 15, '#22c55e', 6);
    }
    
    // Momentum display
    const p1 = ball1.m * ball1.vx;
    const p2 = ball2.m * ball2.vx;
    const totalP = p1 + p2;
    
    ctx.fillStyle = '#64748b';
    ctx.font = '10px JetBrains Mono';
    ctx.fillText(`p1 = ${p1.toFixed(0)}  p2 = ${p2.toFixed(0)}  Total = ${totalP.toFixed(0)}`, 10, 25);
  }
}

// Friction Simulation
class FrictionSimulation extends Simulation {
  constructor() {
    super('canvas-friction');
    this.mu = 0.3;
    this.incline = 20;
    this.block = null;
  }
  
  bindControls() {
    this.bindSlider('ctrl-mu', 'val-mu', v => { this.mu = v / 100; this.resetBlock(); });
    this.bindSlider('ctrl-incline', 'val-incline', v => { this.incline = v; this.resetBlock(); });
  }
  
  bindSlider(id, valId, cb) {
    const slider = document.getElementById(id);
    const val = document.getElementById(valId);
    if (slider) {
      slider.addEventListener('input', e => {
        const v = parseFloat(e.target.value);
        cb(v);
        if (val) val.textContent = id === 'ctrl-mu' ? (v / 100).toFixed(2) : v;
      });
    }
  }
  
  onResize() {
    this.resetBlock();
  }
  
  onReset() {
    this.resetBlock();
  }
  
  resetBlock() {
    this.block = { x: 100, v: 0 };
  }
  
  update(dt) {
    if (!this.block) return;
    
    const g = 300;
    const theta = this.incline * Math.PI / 180;
    
    // Forces on incline: mg*sin(theta) - mu*mg*cos(theta)
    const gParallel = g * Math.sin(theta);
    const friction = this.mu * g * Math.cos(theta);
    
    // Net acceleration
    let a = gParallel - friction;
    
    // Static friction threshold
    if (this.block.v === 0 && a < 0) {
      a = 0;
    }
    
    this.block.v += a * dt;
    if (this.block.v < 0) this.block.v = 0;
    this.block.x += this.block.v * dt;
    
    // Reset if off screen
    if (this.block.x > this.width + 100) {
      this.resetBlock();
    }
  }
  
  draw() {
    const { ctx, width, height, mu, incline, block } = this;
    const theta = incline * Math.PI / 180;
    
    // Draw inclined plane
    ctx.save();
    ctx.translate(0, height * 0.8);
    ctx.rotate(-theta);
    
    // Ramp surface
    ctx.fillStyle = '#334155';
    ctx.fillRect(-50, 0, width * 1.5, 200);
    
    // Block
    if (block) {
      const blockW = 50, blockH = 40;
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(block.x, -blockH, blockW, blockH);
      
      // Force arrows on block
      const blockCx = block.x + blockW / 2;
      const blockCy = -blockH / 2;
      
      // Weight component parallel to surface
      const fScale = 0.3;
      const gParallel = 300 * Math.sin(theta) * fScale;
      DrawUtils.arrow(ctx, blockCx, blockCy, blockCx + gParallel, blockCy, '#ef4444', 6);
      
      // Friction (opposite to motion)
      if (block.v > 0.1 || gParallel > mu * 300 * Math.cos(theta) * fScale) {
        const friction = mu * 300 * Math.cos(theta) * fScale;
        DrawUtils.arrow(ctx, blockCx, blockCy, blockCx - friction, blockCy, '#3b82f6', 6);
      }
    }
    
    ctx.restore();
    
    // Info panel
    ctx.fillStyle = '#64748b';
    ctx.font = '10px JetBrains Mono';
    const criticalAngle = Math.atan(mu) * 180 / Math.PI;
    const willSlide = incline > criticalAngle;
    
    ctx.fillText(`Critical angle: ${criticalAngle.toFixed(1)}deg`, 10, 25);
    ctx.fillStyle = willSlide ? '#22c55e' : '#ef4444';
    ctx.fillText(willSlide ? 'Sliding' : 'Static', 10, 45);
  }
}

// Circular Motion Simulation
class CircularMotionSimulation extends Simulation {
  constructor() {
    super('canvas-circular');
    this.omega = 2;
    this.radius = 100;
    this.angle = 0;
  }
  
  bindControls() {
    this.bindSlider('ctrl-omega', 'val-omega', v => this.omega = v);
    this.bindSlider('ctrl-radius', 'val-radius', v => this.radius = v);
  }
  
  bindSlider(id, valId, cb) {
    const slider = document.getElementById(id);
    const val = document.getElementById(valId);
    if (slider) {
      slider.addEventListener('input', e => {
        cb(parseFloat(e.target.value));
        if (val) val.textContent = e.target.value;
      });
    }
  }
  
  update(dt) {
    this.angle += this.omega * dt;
  }
  
  draw() {
    const { ctx, width, height, omega, radius, angle } = this;
    const cx = width / 2;
    const cy = height / 2;
    
    // Circular path
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Center
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#475569';
    ctx.fill();
    
    // Object position
    const px = cx + radius * Math.cos(angle);
    const py = cy + radius * Math.sin(angle);
    
    // Radius line
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(px, py);
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Object
    ctx.beginPath();
    ctx.arc(px, py, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
    
    // Velocity vector (tangent)
    const v = omega * radius;
    const vScale = 0.3;
    const vx = -Math.sin(angle) * v * vScale;
    const vy = Math.cos(angle) * v * vScale;
    DrawUtils.arrow(ctx, px, py, px + vx, py + vy, '#22c55e', 8);
    
    // Centripetal acceleration (toward center)
    const ac = omega * omega * radius;
    const aScale = 0.02;
    const ax = -Math.cos(angle) * ac * aScale;
    const ay = -Math.sin(angle) * ac * aScale;
    DrawUtils.arrow(ctx, px, py, px + ax, py + ay, '#ef4444', 8);
    
    // Labels
    ctx.fillStyle = '#22c55e';
    ctx.font = '11px Inter';
    ctx.fillText('v', px + vx + 5, py + vy);
    ctx.fillStyle = '#ef4444';
    ctx.fillText('ac', px + ax / 2 + 5, py + ay / 2);
    
    // Info
    ctx.fillStyle = '#64748b';
    ctx.font = '10px JetBrains Mono';
    ctx.fillText(`v = ${v.toFixed(1)} px/s`, 10, 25);
    ctx.fillText(`ac = ${ac.toFixed(1)} px/s2`, 10, 45);
    ctx.fillText(`T = ${(2 * Math.PI / omega).toFixed(2)}s`, 10, 65);
  }
}

// Energy Conservation Simulation
class EnergyConservationSimulation extends Simulation {
  constructor() {
    super('canvas-energy');
    this.dropHeight = 80;
    this.ball = null;
    this.trail = [];
  }
  
  bindControls() {
    this.bindSlider('ctrl-height', 'val-height', v => this.dropHeight = v);
    document.getElementById('btn-drop')?.addEventListener('click', () => this.drop());
  }
  
  bindSlider(id, valId, cb) {
    const slider = document.getElementById(id);
    const val = document.getElementById(valId);
    if (slider) {
      slider.addEventListener('input', e => {
        cb(parseFloat(e.target.value));
        if (val) val.textContent = e.target.value;
      });
    }
  }
  
  drop() {
    const groundY = this.height - 50;
    const maxH = groundY - 50;
    const startY = 50 + (100 - this.dropHeight) / 100 * maxH;
    
    this.ball = {
      x: 100,
      y: startY,
      vx: 100,
      vy: 0
    };
    this.trail = [];
    this.initialEnergy = null;
  }
  
  onReset() {
    this.ball = null;
    this.trail = [];
  }
  
  update(dt) {
    if (!this.ball) return;
    
    const g = 400;
    const groundY = this.height - 50;
    
    this.ball.vy += g * dt;
    this.ball.x += this.ball.vx * dt;
    this.ball.y += this.ball.vy * dt;
    
    this.trail.push({ x: this.ball.x, y: this.ball.y });
    if (this.trail.length > 300) this.trail.shift();
    
    // Ground bounce (energy conserving)
    if (this.ball.y > groundY - 10) {
      this.ball.y = groundY - 10;
      this.ball.vy = -Math.abs(this.ball.vy) * 0.95; // Small energy loss
    }
    
    // Wrap horizontally
    if (this.ball.x > this.width + 20) {
      this.ball.x = -20;
      this.trail = [];
    }
  }
  
  draw() {
    const { ctx, width, height, ball, trail, dropHeight } = this;
    const groundY = height - 50;
    
    // Ground
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, groundY, width, 50);
    
    // Height reference lines
    for (let h = 0; h <= 100; h += 25) {
      const y = 50 + (100 - h) / 100 * (groundY - 50);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
      
      ctx.fillStyle = '#475569';
      ctx.font = '9px Inter';
      ctx.fillText(`${h}%`, 5, y - 3);
    }
    
    // Trail
    if (trail.length > 1) {
      ctx.beginPath();
      ctx.moveTo(trail[0].x, trail[0].y);
      trail.forEach(p => ctx.lineTo(p.x, p.y));
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.4)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    
    // Ball
    if (ball) {
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, 12, 0, Math.PI * 2);
      ctx.fillStyle = '#f59e0b';
      ctx.fill();
      
      // Energy calculation
      const h = groundY - ball.y;
      const maxH = groundY - 50;
      const m = 1, g = 400;
      
      const PE = m * g * h;
      const KE = 0.5 * m * (ball.vx * ball.vx + ball.vy * ball.vy);
      const totalE = PE + KE;
      
      if (!this.initialEnergy) this.initialEnergy = totalE;
      
      // Energy bars
      const barX = width - 120;
      const barH = 100;
      
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(barX, 50, 30, barH);
      
      // PE (from bottom)
      const peH = (PE / this.initialEnergy) * barH;
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(barX, 50 + barH - peH, 30, peH);
      
      // KE (above PE)
      const keH = (KE / this.initialEnergy) * barH;
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(barX, 50 + barH - peH - keH, 30, keH);
      
      // Labels
      ctx.fillStyle = '#f8fafc';
      ctx.font = '10px Inter';
      ctx.fillText('E', barX + 10, 45);
      ctx.fillStyle = '#ef4444';
      ctx.fillText('PE', barX + 40, 50 + barH - peH / 2);
      ctx.fillStyle = '#22c55e';
      ctx.fillText('KE', barX + 40, 50 + barH - peH - keH / 2);
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.classicalPresentation = new ClassicalPresentationController();
});

