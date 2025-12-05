/**
 * Orbital Mechanics - Interactive Simulations
 */

// ============================================
// PRESENTATION CONTROLLER
// ============================================

class OrbitalPresentationController {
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
        case 'ArrowRight':
        case 'ArrowDown':
          e.preventDefault();
          this.nextSlide();
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          e.preventDefault();
          this.prevSlide();
          break;
        case ' ':
          e.preventDefault();
          window.simulationManager?.toggle();
          break;
        case 'r':
        case 'R':
          window.simulationManager?.resetCurrent();
          break;
      }
    });
    
    document.getElementById('btn-next')?.addEventListener('click', () => this.nextSlide());
    document.getElementById('btn-prev')?.addEventListener('click', () => this.prevSlide());
  }
  
  nextSlide() {
    if (this.currentSlide < this.totalSlides - 1) {
      this.goToSlide(this.currentSlide + 1);
    }
  }
  
  prevSlide() {
    if (this.currentSlide > 0) {
      this.goToSlide(this.currentSlide - 1);
    }
  }
  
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
    const slideNum = this.currentSlide + 1;
    window.simulationManager?.activate(slideNum);
  }
  
  initSimulations() {
    const sims = {
      2: new GravitySimulation(),
      3: new CircularOrbitSimulation(),
      4: new KeplerSimulation(),
      5: new EnergySimulation(),
      6: new EscapeVelocitySimulation(),
      7: new HohmannSimulation(),
      8: new ThreeBodySimulation()
    };
    
    Object.entries(sims).forEach(([id, sim]) => {
      window.simulationManager.register(parseInt(id), sim);
    });
  }
}

// ============================================
// GRAVITY SIMULATION
// ============================================

class GravitySimulation extends Simulation {
  constructor() {
    super('canvas-gravity');
    this.mass1 = 50;
    this.mass2 = 30;
    this.body1 = { x: 0, y: 0, vx: 0, vy: 0 };
    this.body2 = { x: 0, y: 0, vx: 0, vy: 0 };
  }
  
  bindControls() {
    this.bindSlider('ctrl-mass1', 'val-mass1', v => this.mass1 = v);
    this.bindSlider('ctrl-mass2', 'val-mass2', v => this.mass2 = v);
  }
  
  bindSlider(sliderId, valueId, callback) {
    const slider = document.getElementById(sliderId);
    const valueEl = document.getElementById(valueId);
    if (slider) {
      slider.addEventListener('input', (e) => {
        const value = parseFloat(e.target.value);
        callback(value);
        if (valueEl) valueEl.textContent = value;
      });
    }
  }
  
  onResize() {
    this.resetBodies();
  }
  
  onReset() {
    this.resetBodies();
  }
  
  resetBodies() {
    const cx = this.width / 2;
    const cy = this.height / 2;
    const dist = 150;
    
    this.body1 = { x: cx - dist/2, y: cy, vx: 0, vy: -0.8 };
    this.body2 = { x: cx + dist/2, y: cy, vx: 0, vy: 0.8 };
  }
  
  update(dt) {
    if (!this.width) return;
    
    if (!this.body1.x) this.resetBodies();
    
    const G = 500;
    const dx = this.body2.x - this.body1.x;
    const dy = this.body2.y - this.body1.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    if (dist < 20) return;
    
    const force = G * this.mass1 * this.mass2 / (dist * dist);
    const fx = force * dx / dist;
    const fy = force * dy / dist;
    
    this.body1.vx += fx / this.mass1 * dt * 60;
    this.body1.vy += fy / this.mass1 * dt * 60;
    this.body2.vx -= fx / this.mass2 * dt * 60;
    this.body2.vy -= fy / this.mass2 * dt * 60;
    
    this.body1.x += this.body1.vx;
    this.body1.y += this.body1.vy;
    this.body2.x += this.body2.vx;
    this.body2.y += this.body2.vy;
  }
  
  draw() {
    const { ctx, width, height, body1, body2, mass1, mass2 } = this;
    
    // Force vector
    const dx = body2.x - body1.x;
    const dy = body2.y - body1.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    if (dist > 20) {
      const forceScale = 0.3;
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.6)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(body1.x, body1.y);
      ctx.lineTo(body2.x, body2.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    
    // Body 1
    const r1 = 10 + mass1 * 0.3;
    ctx.beginPath();
    ctx.arc(body1.x, body1.y, r1, 0, Math.PI * 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
    
    // Body 2
    const r2 = 10 + mass2 * 0.3;
    ctx.beginPath();
    ctx.arc(body2.x, body2.y, r2, 0, Math.PI * 2);
    ctx.fillStyle = '#3b82f6';
    ctx.fill();
    
    // Labels
    ctx.fillStyle = '#f8fafc';
    ctx.font = '12px JetBrains Mono';
    ctx.fillText('m1', body1.x - 10, body1.y - r1 - 8);
    ctx.fillText('m2', body2.x - 10, body2.y - r2 - 8);
  }
}

// ============================================
// CIRCULAR ORBIT SIMULATION
// ============================================

class CircularOrbitSimulation extends Simulation {
  constructor() {
    super('canvas-circular');
    this.radius = 150;
    this.centralMass = 100;
    this.angle = 0;
  }
  
  bindControls() {
    this.bindSlider('ctrl-radius', 'val-radius', v => this.radius = v);
    this.bindSlider('ctrl-central', 'val-central', v => this.centralMass = v);
  }
  
  bindSlider(sliderId, valueId, callback) {
    const slider = document.getElementById(sliderId);
    const valueEl = document.getElementById(valueId);
    if (slider) {
      slider.addEventListener('input', (e) => {
        const value = parseFloat(e.target.value);
        callback(value);
        if (valueEl) valueEl.textContent = value;
      });
    }
  }
  
  update(dt) {
    const omega = Math.sqrt(this.centralMass / (this.radius * this.radius * this.radius)) * 2;
    this.angle += omega * dt * 60;
  }
  
  draw() {
    const { ctx, width, height, radius, centralMass, angle } = this;
    const cx = width / 2;
    const cy = height / 2;
    
    // Scale orbit to fit within canvas bounds
    const maxRadius = Math.min(width, height) / 2 - 50;
    const effectiveRadius = Math.min(radius, maxRadius);
    const scale = effectiveRadius / radius;
    
    // Orbit path
    ctx.beginPath();
    ctx.arc(cx, cy, effectiveRadius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.3)';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Central body (also scaled)
    const centralRadius = Math.min(15 + centralMass * 0.1, effectiveRadius * 0.3);
    ctx.beginPath();
    ctx.arc(cx, cy, centralRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
    
    // Orbiting body
    const px = cx + effectiveRadius * Math.cos(angle);
    const py = cy + effectiveRadius * Math.sin(angle);
    
    ctx.beginPath();
    ctx.arc(px, py, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#3b82f6';
    ctx.fill();
    
    // Velocity vector (scaled)
    const vScale = Math.min(40, effectiveRadius * 0.3);
    const vx = -Math.sin(angle) * vScale;
    const vy = Math.cos(angle) * vScale;
    DrawUtils.arrow(ctx, px, py, px + vx, py + vy, '#22c55e', 8);
    
    // Radius line
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(px, py);
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Labels
    ctx.fillStyle = '#f8fafc';
    ctx.font = '12px Inter';
    ctx.fillText('M', cx - 5, cy + 4);
    ctx.fillStyle = '#22c55e';
    ctx.fillText('v', px + vx/2 + 5, py + vy/2 - 5);
    
    // Show scale info if scaled down
    if (scale < 1) {
      ctx.fillStyle = '#64748b';
      ctx.font = '10px Inter';
      ctx.fillText(`Scaled: ${Math.round(scale * 100)}%`, 10, height - 10);
    }
  }
}

// ============================================
// KEPLER SIMULATION
// ============================================

class KeplerSimulation extends Simulation {
  constructor() {
    super('canvas-kepler');
    this.eccentricity = 0.5;
    this.semiMajor = 120;
    this.angle = 0;
    this.trail = [];
  }
  
  bindControls() {
    const eccSlider = document.getElementById('ctrl-ecc');
    const eccValue = document.getElementById('val-ecc');
    if (eccSlider) {
      eccSlider.addEventListener('input', (e) => {
        this.eccentricity = parseFloat(e.target.value) / 100;
        if (eccValue) eccValue.textContent = this.eccentricity.toFixed(2);
        this.trail = [];
      });
    }
    
    this.bindSlider('ctrl-sma', 'val-sma', v => { this.semiMajor = v; this.trail = []; });
  }
  
  bindSlider(sliderId, valueId, callback) {
    const slider = document.getElementById(sliderId);
    const valueEl = document.getElementById(valueId);
    if (slider) {
      slider.addEventListener('input', (e) => {
        const value = parseFloat(e.target.value);
        callback(value);
        if (valueEl) valueEl.textContent = value;
      });
    }
  }
  
  onReset() {
    this.angle = 0;
    this.trail = [];
  }
  
  update(dt) {
    const { eccentricity, semiMajor } = this;
    
    // Kepler's second law: equal areas in equal times
    const r = semiMajor * (1 - eccentricity * eccentricity) / (1 + eccentricity * Math.cos(this.angle));
    const angularMomentum = Math.sqrt(semiMajor * (1 - eccentricity * eccentricity));
    const omega = angularMomentum / (r * r) * 0.5;
    
    this.angle += omega * dt * 60;
  }
  
  draw() {
    const { ctx, width, height, eccentricity, semiMajor, angle, trail } = this;
    const cx = width / 2;
    const cy = height / 2;
    
    const semiMinor = semiMajor * Math.sqrt(1 - eccentricity * eccentricity);
    const focusOffset = semiMajor * eccentricity;
    
    // Ellipse
    ctx.beginPath();
    ctx.ellipse(cx, cy, semiMajor, semiMinor, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Focus (Sun)
    const focusX = cx - focusOffset;
    ctx.beginPath();
    ctx.arc(focusX, cy, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
    
    // Planet position
    const r = semiMajor * (1 - eccentricity * eccentricity) / (1 + eccentricity * Math.cos(angle));
    const px = focusX + r * Math.cos(angle);
    const py = cy + r * Math.sin(angle);
    
    // Trail
    trail.push({ x: px, y: py });
    if (trail.length > 200) trail.shift();
    
    if (trail.length > 1) {
      ctx.beginPath();
      ctx.moveTo(trail[0].x, trail[0].y);
      trail.forEach(p => ctx.lineTo(p.x, p.y));
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    
    // Area sweep visualization
    ctx.beginPath();
    ctx.moveTo(focusX, cy);
    ctx.lineTo(px, py);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();
    
    // Planet
    ctx.beginPath();
    ctx.arc(px, py, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#3b82f6';
    ctx.fill();
    
    // Labels
    ctx.fillStyle = '#f8fafc';
    ctx.font = '11px Inter';
    ctx.fillText('Focus', focusX - 15, cy + 30);
    ctx.fillText('r', (focusX + px) / 2 + 5, (cy + py) / 2 - 5);
  }
}

// ============================================
// ENERGY SIMULATION
// ============================================

class EnergySimulation extends Simulation {
  constructor() {
    super('canvas-energy');
    this.angle = 0;
    this.eccentricity = 0.5;
    this.semiMajor = 80;  // Smaller for better fit
  }
  
  update(dt) {
    const { eccentricity, semiMajor } = this;
    const r = semiMajor * (1 - eccentricity * eccentricity) / (1 + eccentricity * Math.cos(this.angle));
    // Kepler's second law - areal velocity is constant
    const h = Math.sqrt(semiMajor * (1 - eccentricity * eccentricity));
    const omega = h / (r * r) * 0.3;  // Reduced speed for smoother animation
    this.angle += omega * dt * 60;
  }
  
  draw() {
    const { ctx, width, height, angle, eccentricity, semiMajor } = this;
    
    // Scale orbit to fit left side of canvas
    const orbitAreaWidth = width * 0.45;
    const maxOrbitSize = Math.min(orbitAreaWidth, height) / 2 - 30;
    const scale = Math.min(1, maxOrbitSize / semiMajor);
    const scaledMajor = semiMajor * scale;
    const scaledMinor = scaledMajor * Math.sqrt(1 - eccentricity * eccentricity);
    
    const orbitCx = width * 0.25;
    const orbitCy = height / 2;
    const focusOffset = scaledMajor * eccentricity;
    
    // Orbit path
    ctx.beginPath();
    ctx.ellipse(orbitCx, orbitCy, scaledMajor, scaledMinor, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.3)';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Sun at focus
    const sunX = orbitCx - focusOffset;
    ctx.beginPath();
    ctx.arc(sunX, orbitCy, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
    
    // Planet position (using actual orbit equation)
    const r = semiMajor * (1 - eccentricity * eccentricity) / (1 + eccentricity * Math.cos(angle));
    const scaledR = r * scale;
    const px = sunX + scaledR * Math.cos(angle);
    const py = orbitCy + scaledR * Math.sin(angle);
    
    // Radius line
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(sunX, orbitCy);
    ctx.lineTo(px, py);
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Planet
    ctx.beginPath();
    ctx.arc(px, py, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#3b82f6';
    ctx.fill();
    
    // Velocity indicator (tangent to orbit)
    const vMag = Math.sqrt(2/r - 1/semiMajor) * 20 * scale;  // vis-viva equation scaled
    const vAngle = angle + Math.PI/2 + eccentricity * Math.sin(angle) * 0.5;
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + vMag * Math.cos(vAngle), py + vMag * Math.sin(vAngle));
    ctx.stroke();
    
    // Energy display area
    const graphX = width * 0.52;
    const graphW = width * 0.45;
    const graphY = 25;
    const graphH = height - 50;
    const barW = 50;
    const barGap = 20;
    
    // Calculate energies (normalized for display)
    const GM = 1000;
    const rMin = semiMajor * (1 - eccentricity);
    const rMax = semiMajor * (1 + eccentricity);
    
    // Current energies
    const KE = GM / (2 * r);
    const PE = -GM / r;
    const totalE = -GM / (2 * semiMajor);  // Constant
    
    // Max values for scaling
    const KEmax = GM / (2 * rMin);
    const PEmax = Math.abs(-GM / rMax);
    
    const barMaxH = graphH * 0.35;
    const zeroY = graphY + graphH * 0.45;  // Zero line position
    
    // Background
    ctx.fillStyle = 'rgba(15, 23, 42, 0.5)';
    ctx.fillRect(graphX, graphY, graphW, graphH);
    
    // Zero line
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(graphX + 10, zeroY);
    ctx.lineTo(graphX + graphW - 10, zeroY);
    ctx.stroke();
    
    // KE bar (positive, above zero)
    const keH = (KE / KEmax) * barMaxH;
    const keX = graphX + graphW * 0.2;
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(keX, zeroY - keH, barW, keH);
    
    // PE bar (negative, below zero)
    const peH = (Math.abs(PE) / (GM / rMin)) * barMaxH;
    const peX = graphX + graphW * 0.5;
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(peX, zeroY, barW, peH);
    
    // Total energy line (constant, negative)
    const totalY = zeroY + (Math.abs(totalE) / (GM / rMin)) * barMaxH * 0.5;
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(graphX + 10, totalY);
    ctx.lineTo(graphX + graphW - 10, totalY);
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Labels
    ctx.fillStyle = '#22c55e';
    ctx.font = '11px Inter';
    ctx.textAlign = 'center';
    ctx.fillText('KE', keX + barW/2, graphY + graphH - 5);
    ctx.fillText(`+${(KE/10).toFixed(0)}`, keX + barW/2, zeroY - keH - 5);
    
    ctx.fillStyle = '#ef4444';
    ctx.fillText('PE', peX + barW/2, graphY + graphH - 5);
    ctx.fillText(`${(PE/10).toFixed(0)}`, peX + barW/2, zeroY + peH + 15);
    
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'left';
    ctx.fillText('E=0', graphX + graphW - 35, zeroY - 5);
    ctx.fillStyle = '#f8fafc';
    ctx.fillText('Total E', graphX + graphW - 45, totalY - 5);
    
    // Position indicator
    ctx.fillStyle = '#64748b';
    ctx.font = '10px Inter';
    const posLabel = angle % (2 * Math.PI) < Math.PI ? 
      (Math.abs(angle % (2 * Math.PI) - Math.PI/2) < 0.5 ? 'Aphelion' : '') :
      (Math.abs(angle % (2 * Math.PI) - 3*Math.PI/2) < 0.5 ? 'Perihelion' : '');
    if (posLabel) {
      ctx.fillText(posLabel, px - 25, py - 15);
    }
    
    ctx.textAlign = 'left';
  }
}

// ============================================
// ESCAPE VELOCITY SIMULATION
// ============================================

class EscapeVelocitySimulation extends Simulation {
  constructor() {
    super('canvas-escape');
    this.launchPercent = 100;
    this.projectile = null;
    this.trail = [];
    this.escaped = false;
    this.crashed = false;
  }
  
  bindControls() {
    this.bindSlider('ctrl-launch', 'val-launch', v => this.launchPercent = v);
    
    document.getElementById('btn-launch')?.addEventListener('click', () => {
      this.launch();
    });
  }
  
  bindSlider(sliderId, valueId, callback) {
    const slider = document.getElementById(sliderId);
    const valueEl = document.getElementById(valueId);
    if (slider) {
      slider.addEventListener('input', (e) => {
        const value = parseFloat(e.target.value);
        callback(value);
        if (valueEl) valueEl.textContent = value;
      });
    }
  }
  
  launch() {
    const cx = this.width / 2;
    const cy = this.height / 2;
    const planetRadius = 50;
    
    const escapeV = 4;
    const v = escapeV * (this.launchPercent / 100);
    
    this.projectile = {
      x: cx,
      y: cy - planetRadius - 10,
      vx: 0,
      vy: -v
    };
    this.trail = [];
    this.escaped = false;
    this.crashed = false;
  }
  
  onReset() {
    this.projectile = null;
    this.trail = [];
    this.escaped = false;
    this.crashed = false;
  }
  
  update(dt) {
    if (!this.projectile || this.escaped || this.crashed) return;
    
    const cx = this.width / 2;
    const cy = this.height / 2;
    const GM = 1000;
    const planetRadius = 50;
    
    const dx = this.projectile.x - cx;
    const dy = this.projectile.y - cy;
    const r = Math.sqrt(dx * dx + dy * dy);
    
    // Check collision with planet
    if (r < planetRadius) {
      this.crashed = true;
      return;
    }
    
    // Check if escaped (far enough away with positive velocity away from planet)
    const radialVelocity = (dx * this.projectile.vx + dy * this.projectile.vy) / r;
    if (r > Math.max(this.width, this.height) * 0.6 && radialVelocity > 0) {
      this.escaped = true;
      return;
    }
    
    const a = -GM / (r * r * r);
    this.projectile.vx += a * dx * dt * 60;
    this.projectile.vy += a * dy * dt * 60;
    
    this.projectile.x += this.projectile.vx * dt * 60;
    this.projectile.y += this.projectile.vy * dt * 60;
    
    this.trail.push({ x: this.projectile.x, y: this.projectile.y });
    if (this.trail.length > 500) this.trail.shift();
  }
  
  draw() {
    const { ctx, width, height, projectile, trail, launchPercent, escaped, crashed } = this;
    const cx = width / 2;
    const cy = height / 2;
    const planetRadius = 50;
    
    // Planet with atmosphere glow
    const gradient = ctx.createRadialGradient(cx, cy, planetRadius * 0.8, cx, cy, planetRadius * 1.3);
    gradient.addColorStop(0, '#f59e0b');
    gradient.addColorStop(0.7, '#f59e0b');
    gradient.addColorStop(1, 'rgba(245, 158, 11, 0)');
    
    ctx.beginPath();
    ctx.arc(cx, cy, planetRadius * 1.3, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
    
    ctx.beginPath();
    ctx.arc(cx, cy, planetRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
    
    // Escape boundary indicator (dotted circle)
    ctx.beginPath();
    ctx.arc(cx, cy, Math.min(width, height) * 0.45, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(34, 197, 94, 0.2)';
    ctx.setLineDash([5, 10]);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Trail (clipped to canvas)
    if (trail.length > 1) {
      ctx.beginPath();
      ctx.moveTo(
        Math.max(0, Math.min(width, trail[0].x)),
        Math.max(0, Math.min(height, trail[0].y))
      );
      trail.forEach(p => {
        const clampedX = Math.max(0, Math.min(width, p.x));
        const clampedY = Math.max(0, Math.min(height, p.y));
        ctx.lineTo(clampedX, clampedY);
      });
      ctx.strokeStyle = launchPercent >= 100 ? 'rgba(34, 197, 94, 0.5)' : 'rgba(239, 68, 68, 0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    
    // Projectile (clamped to visible area with indicator when off-screen)
    if (projectile && !crashed) {
      const px = projectile.x;
      const py = projectile.y;
      const isOffScreen = px < 0 || px > width || py < 0 || py > height;
      
      if (isOffScreen && !escaped) {
        // Draw arrow pointing to projectile location
        const angle = Math.atan2(py - cy, px - cx);
        const edgeX = cx + Math.cos(angle) * (Math.min(width, height) / 2 - 30);
        const edgeY = cy + Math.sin(angle) * (Math.min(width, height) / 2 - 30);
        
        // Arrow indicator
        ctx.save();
        ctx.translate(edgeX, edgeY);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.moveTo(15, 0);
        ctx.lineTo(0, -8);
        ctx.lineTo(0, 8);
        ctx.closePath();
        ctx.fillStyle = '#3b82f6';
        ctx.fill();
        ctx.restore();
        
        // Distance indicator
        const dist = Math.sqrt((px - cx) ** 2 + (py - cy) ** 2);
        ctx.fillStyle = '#64748b';
        ctx.font = '10px Inter';
        ctx.fillText(`${Math.round(dist)}px`, edgeX - 15, edgeY + 20);
      } else if (!escaped) {
        ctx.beginPath();
        ctx.arc(px, py, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#3b82f6';
        ctx.fill();
      }
    }
    
    // Status text
    ctx.fillStyle = '#f8fafc';
    ctx.font = '13px Inter';
    ctx.textAlign = 'center';
    
    if (crashed) {
      ctx.fillStyle = '#ef4444';
      ctx.fillText('Crashed into planet!', cx, 25);
    } else if (escaped) {
      ctx.fillStyle = '#22c55e';
      ctx.fillText('Escaped! Object has left gravitational influence', cx, 25);
    } else if (launchPercent < 100) {
      ctx.fillText('Below escape velocity - will fall back', cx, 25);
    } else if (launchPercent === 100) {
      ctx.fillText('At escape velocity - barely escapes', cx, 25);
    } else {
      ctx.fillText('Above escape velocity - escapes with excess energy', cx, 25);
    }
    
    ctx.textAlign = 'left';
  }
}

// ============================================
// HOHMANN TRANSFER SIMULATION
// ============================================

class HohmannSimulation extends Simulation {
  constructor() {
    super('canvas-hohmann');
    this.innerRadius = 80;
    this.outerRadius = 180;
    this.transferring = false;
    this.angle = 0;
    this.transferAngle = 0;
    this.phase = 'inner'; // 'inner', 'transfer', 'outer'
  }
  
  bindControls() {
    this.bindSlider('ctrl-inner', 'val-inner', v => { this.innerRadius = v; this.reset(); });
    this.bindSlider('ctrl-outer', 'val-outer', v => { this.outerRadius = v; this.reset(); });
    
    document.getElementById('btn-transfer')?.addEventListener('click', () => {
      if (this.phase === 'inner') {
        this.phase = 'transfer';
        this.transferAngle = 0;
      }
    });
  }
  
  bindSlider(sliderId, valueId, callback) {
    const slider = document.getElementById(sliderId);
    const valueEl = document.getElementById(valueId);
    if (slider) {
      slider.addEventListener('input', (e) => {
        const value = parseFloat(e.target.value);
        callback(value);
        if (valueEl) valueEl.textContent = value;
      });
    }
  }
  
  onReset() {
    this.angle = 0;
    this.transferAngle = 0;
    this.phase = 'inner';
  }
  
  update(dt) {
    const { innerRadius, outerRadius, phase } = this;
    
    if (phase === 'inner') {
      const omega = Math.sqrt(1 / (innerRadius * innerRadius * innerRadius)) * 100;
      this.angle += omega * dt;
    } else if (phase === 'transfer') {
      const transferA = (innerRadius + outerRadius) / 2;
      const omega = Math.sqrt(1 / (transferA * transferA * transferA)) * 100;
      this.transferAngle += omega * dt;
      
      if (this.transferAngle >= Math.PI) {
        this.phase = 'outer';
        this.angle = Math.PI;
      }
    } else {
      const omega = Math.sqrt(1 / (outerRadius * outerRadius * outerRadius)) * 100;
      this.angle += omega * dt;
    }
  }
  
  draw() {
    const { ctx, width, height, innerRadius, outerRadius, angle, transferAngle, phase } = this;
    const cx = width / 2;
    const cy = height / 2;
    
    // Use FIXED scale based on maximum possible orbit (250km from slider max)
    // This ensures both orbits visibly change when sliders move
    const maxPossibleRadius = 250;
    const availableRadius = Math.min(width, height) / 2 - 40;
    const scale = availableRadius / maxPossibleRadius;
    
    const scaledInner = innerRadius * scale;
    const scaledOuter = outerRadius * scale;
    
    // Inner orbit
    ctx.beginPath();
    ctx.arc(cx, cy, scaledInner, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Outer orbit
    ctx.beginPath();
    ctx.arc(cx, cy, scaledOuter, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(34, 197, 94, 0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Transfer orbit (ellipse)
    const transferA = (scaledInner + scaledOuter) / 2;
    const transferB = Math.sqrt(scaledInner * scaledOuter);
    const focusOffset = transferA - scaledInner;
    
    ctx.beginPath();
    ctx.ellipse(cx + focusOffset, cy, transferA, transferB, 0, Math.PI, 0);
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Central body
    const centralSize = Math.max(8, Math.min(15, scaledInner * 0.15));
    ctx.beginPath();
    ctx.arc(cx, cy, centralSize, 0, Math.PI * 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
    
    // Spacecraft
    let sx, sy;
    if (phase === 'inner') {
      sx = cx + scaledInner * Math.cos(angle);
      sy = cy + scaledInner * Math.sin(angle);
    } else if (phase === 'transfer') {
      // Correct ellipse parametric calculation for transfer orbit
      const ecc = (scaledOuter - scaledInner) / (scaledOuter + scaledInner);
      const r = transferA * (1 - ecc * ecc) / (1 + ecc * Math.cos(transferAngle));
      sx = cx + r * Math.cos(transferAngle + Math.PI);
      sy = cy + r * Math.sin(transferAngle + Math.PI);
    } else {
      sx = cx + scaledOuter * Math.cos(angle);
      sy = cy + scaledOuter * Math.sin(angle);
    }
    
    const spacecraftSize = Math.max(5, Math.min(8, scaledInner * 0.1));
    ctx.beginPath();
    ctx.arc(sx, sy, spacecraftSize, 0, Math.PI * 2);
    ctx.fillStyle = '#3b82f6';
    ctx.fill();
    
    // Labels with actual km values
    ctx.font = '10px JetBrains Mono';
    
    // Inner orbit label
    ctx.fillStyle = 'rgba(59, 130, 246, 0.8)';
    ctx.fillText(`${innerRadius} km`, cx + scaledInner + 5, cy - 5);
    
    // Outer orbit label  
    ctx.fillStyle = 'rgba(34, 197, 94, 0.8)';
    ctx.fillText(`${outerRadius} km`, cx + scaledOuter + 5, cy - 5);
    
    // Phase indicator
    ctx.fillStyle = '#f8fafc';
    ctx.font = '11px Inter';
    const phaseText = phase === 'inner' ? 'Orbiting (Click Transfer)' : 
                      phase === 'transfer' ? 'Transferring...' : 'Reached outer orbit';
    ctx.fillText(phaseText, 10, 20);
    
    // Delta-V info
    ctx.fillStyle = '#64748b';
    ctx.font = '10px JetBrains Mono';
    const deltaV = Math.sqrt(1/innerRadius) * (Math.sqrt(2*outerRadius/(innerRadius+outerRadius)) - 1);
    ctx.fillText(`Transfer distance: ${outerRadius - innerRadius} km`, 10, height - 10);
  }
}

// ============================================
// THREE BODY SIMULATION
// ============================================

class ThreeBodySimulation extends Simulation {
  constructor() {
    super('canvas-threebody');
    this.bodies = [];
    this.trails = [[], [], []];
    this.config = 'figure8';
    this.G = 1;  // Will be adjusted per configuration
  }
  
  bindControls() {
    const buttons = document.querySelectorAll('[data-config]');
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.config = btn.dataset.config;
        this.setupConfig();
      });
    });
  }
  
  onResize() {
    this.setupConfig();
  }
  
  onReset() {
    this.setupConfig();
  }
  
  setupConfig() {
    const cx = this.width / 2;
    const cy = this.height / 2;
    this.trails = [[], [], []];
    
    if (this.config === 'figure8') {
      // Correct Figure-8 initial conditions (Chenciner & Montgomery 2000)
      // These are the precise initial conditions that create a stable figure-8
      const scale = 80;
      this.G = 1;
      
      // Initial positions on a line
      const x1 = -0.97000436;
      const y1 = 0.24308753;
      
      // Velocities (body 3 has twice the opposite velocity of bodies 1,2)
      const vx3 = -0.93240737;
      const vy3 = -0.86473146;
      const vx12 = -vx3 / 2;
      const vy12 = -vy3 / 2;
      
      this.bodies = [
        { x: cx + x1 * scale, y: cy - y1 * scale, vx: vx12 * 2, vy: vy12 * 2, m: 1 },
        { x: cx - x1 * scale, y: cy + y1 * scale, vx: vx12 * 2, vy: vy12 * 2, m: 1 },
        { x: cx, y: cy, vx: vx3 * 2, vy: vy3 * 2, m: 1 }
      ];
    } else if (this.config === 'lagrange') {
      // Lagrange equilateral triangle - all bodies orbit the common center
      // For stability, they need specific angular velocity
      const r = 80;
      this.G = 1;
      
      // Angular velocity for circular orbits: omega = sqrt(G*M_total / r^3)
      // For 3 equal masses at vertices of equilateral triangle
      const omega = Math.sqrt(3 * this.G / (r * r * r)) * 0.8;
      
      // Positions at vertices of equilateral triangle
      const angles = [Math.PI/2, Math.PI/2 + 2*Math.PI/3, Math.PI/2 + 4*Math.PI/3];
      
      this.bodies = angles.map((angle, i) => ({
        x: cx + r * Math.cos(angle),
        y: cy - r * Math.sin(angle),
        // Velocity perpendicular to radius (tangential)
        vx: omega * r * Math.sin(angle) * 60,
        vy: omega * r * Math.cos(angle) * 60,
        m: 1
      }));
    } else {
      // Chaotic - but constrained to stay interesting
      this.G = 0.5;
      const r = 60;
      this.bodies = [];
      
      // Create with zero net momentum for center-of-mass stability
      let totalVx = 0, totalVy = 0;
      for (let i = 0; i < 2; i++) {
        const angle = (i / 2) * Math.PI * 2 + Math.random() * 0.5;
        const vx = (Math.random() - 0.5) * 1.5;
        const vy = (Math.random() - 0.5) * 1.5;
        totalVx += vx;
        totalVy += vy;
        this.bodies.push({
          x: cx + r * Math.cos(angle) + (Math.random() - 0.5) * 40,
          y: cy + r * Math.sin(angle) + (Math.random() - 0.5) * 40,
          vx, vy, m: 1
        });
      }
      // Third body balances momentum
      this.bodies.push({
        x: cx + (Math.random() - 0.5) * 60,
        y: cy + (Math.random() - 0.5) * 60,
        vx: -totalVx,
        vy: -totalVy,
        m: 1
      });
    }
  }
  
  update(dt) {
    if (this.bodies.length < 3) this.setupConfig();
    
    const { G, width, height } = this;
    const bodies = this.bodies;
    const cx = width / 2;
    const cy = height / 2;
    
    // Use smaller timestep for stability
    const subSteps = 4;
    const subDt = dt / subSteps;
    
    for (let step = 0; step < subSteps; step++) {
      // Calculate forces using softened gravity to prevent singularities
      const forces = bodies.map(() => ({ fx: 0, fy: 0 }));
      const softening = 10; // Softening parameter to prevent infinite forces
      
      for (let i = 0; i < bodies.length; i++) {
        for (let j = i + 1; j < bodies.length; j++) {
          const dx = bodies[j].x - bodies[i].x;
          const dy = bodies[j].y - bodies[i].y;
          const r2 = dx * dx + dy * dy + softening * softening;
          const r = Math.sqrt(r2);
          
          const f = G * bodies[i].m * bodies[j].m / r2;
          const fx = f * dx / r;
          const fy = f * dy / r;
          
          forces[i].fx += fx;
          forces[i].fy += fy;
          forces[j].fx -= fx;
          forces[j].fy -= fy;
        }
      }
      
      // Update velocities and positions (leapfrog integration for better energy conservation)
      for (let i = 0; i < bodies.length; i++) {
        bodies[i].vx += forces[i].fx / bodies[i].m * subDt * 60;
        bodies[i].vy += forces[i].fy / bodies[i].m * subDt * 60;
        bodies[i].x += bodies[i].vx * subDt * 60;
        bodies[i].y += bodies[i].vy * subDt * 60;
      }
    }
    
    // Strong boundary - keep bodies within visible area
    const maxDist = Math.min(width, height) * 0.4;
    for (let i = 0; i < bodies.length; i++) {
      const dx = bodies[i].x - cx;
      const dy = bodies[i].y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist > maxDist) {
        // Apply strong restoring force that increases with distance
        const overDist = dist - maxDist;
        const restore = 0.1 * overDist + 0.01 * overDist * overDist;
        bodies[i].vx -= (dx / dist) * restore;
        bodies[i].vy -= (dy / dist) * restore;
        
        // Hard clamp if too far
        if (dist > maxDist * 1.5) {
          const scale = maxDist * 1.2 / dist;
          bodies[i].x = cx + dx * scale;
          bodies[i].y = cy + dy * scale;
          bodies[i].vx *= 0.5;
          bodies[i].vy *= 0.5;
        }
      }
      
      // Limit maximum velocity
      const maxVel = 8;
      const vel = Math.sqrt(bodies[i].vx * bodies[i].vx + bodies[i].vy * bodies[i].vy);
      if (vel > maxVel) {
        bodies[i].vx = (bodies[i].vx / vel) * maxVel;
        bodies[i].vy = (bodies[i].vy / vel) * maxVel;
      }
    }
    
    // Record trail
    for (let i = 0; i < bodies.length; i++) {
      this.trails[i].push({ x: bodies[i].x, y: bodies[i].y });
      if (this.trails[i].length > 400) this.trails[i].shift();
    }
  }
  
  draw() {
    const { ctx, bodies, trails, width, height } = this;
    const colors = ['#f59e0b', '#3b82f6', '#22c55e'];
    const cx = width / 2;
    const cy = height / 2;
    
    // Draw boundary hint
    ctx.beginPath();
    ctx.arc(cx, cy, Math.min(width, height) * 0.45, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    ctx.stroke();
    
    // Trails with gradient fade
    trails.forEach((trail, i) => {
      if (trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(trail[0].x, trail[0].y);
        trail.forEach(p => ctx.lineTo(p.x, p.y));
        ctx.strokeStyle = colors[i] + '55';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    });
    
    // Bodies with glow effect
    bodies.forEach((body, i) => {
      // Glow
      const gradient = ctx.createRadialGradient(body.x, body.y, 0, body.x, body.y, 20);
      gradient.addColorStop(0, colors[i] + '66');
      gradient.addColorStop(1, colors[i] + '00');
      ctx.beginPath();
      ctx.arc(body.x, body.y, 20, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
      
      // Body
      ctx.beginPath();
      ctx.arc(body.x, body.y, 10, 0, Math.PI * 2);
      ctx.fillStyle = colors[i];
      ctx.fill();
    });
    
    // Configuration label
    ctx.fillStyle = '#64748b';
    ctx.font = '10px Inter';
    const configLabel = this.config === 'figure8' ? 'Figure-8 Orbit' :
                        this.config === 'lagrange' ? 'Lagrange Configuration' : 'Chaotic';
    ctx.fillText(configLabel, 10, height - 10);
  }
}

// ============================================
// INITIALIZE
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  window.orbitalPresentation = new OrbitalPresentationController();
});

