/**
 * Thermodynamics - Interactive Simulations
 */

class ThermoPresentationController {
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
      2: new KineticSimulation(),
      3: new IdealGasSimulation(),
      4: new FirstLawSimulation(),
      5: new EngineSimulation(),
      6: new EntropySimulation(),
      7: new SecondLawSimulation()
    };
    Object.entries(sims).forEach(([id, sim]) => {
      window.simulationManager.register(parseInt(id), sim);
    });
  }
}

// Kinetic Theory Simulation
class KineticSimulation extends Simulation {
  constructor() {
    super('canvas-kinetic');
    this.temperature = 300;
    this.particles = [];
  }
  
  bindControls() {
    const slider = document.getElementById('ctrl-temp');
    const value = document.getElementById('val-temp');
    if (slider) {
      slider.addEventListener('input', (e) => {
        this.temperature = parseFloat(e.target.value);
        if (value) value.textContent = this.temperature;
        this.updateSpeeds();
      });
    }
  }
  
  onResize() {
    this.initParticles();
  }
  
  onReset() {
    this.initParticles();
  }
  
  initParticles() {
    this.particles = [];
    const count = 60;
    for (let i = 0; i < count; i++) {
      const speed = this.getSpeed();
      const angle = Math.random() * Math.PI * 2;
      this.particles.push({
        x: Math.random() * (this.width - 40) + 20,
        y: Math.random() * (this.height - 40) + 20,
        vx: speed * Math.cos(angle),
        vy: speed * Math.sin(angle),
        radius: 4
      });
    }
  }
  
  getSpeed() {
    return Math.sqrt(this.temperature / 300) * 3 * (0.5 + Math.random());
  }
  
  updateSpeeds() {
    const factor = Math.sqrt(this.temperature / 300);
    this.particles.forEach(p => {
      const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
      const newSpeed = factor * 3 * (0.5 + Math.random());
      if (speed > 0) {
        p.vx = p.vx / speed * newSpeed;
        p.vy = p.vy / speed * newSpeed;
      }
    });
  }
  
  update(dt) {
    if (this.particles.length === 0) this.initParticles();
    
    this.particles.forEach(p => {
      p.x += p.vx * dt * 60;
      p.y += p.vy * dt * 60;
      
      if (p.x < p.radius) { p.x = p.radius; p.vx *= -1; }
      if (p.x > this.width - p.radius) { p.x = this.width - p.radius; p.vx *= -1; }
      if (p.y < p.radius) { p.y = p.radius; p.vy *= -1; }
      if (p.y > this.height - p.radius) { p.y = this.height - p.radius; p.vy *= -1; }
    });
  }
  
  draw() {
    const { ctx, particles, temperature } = this;
    
    // Container
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, this.width - 20, this.height - 20);
    
    // Particles with color based on speed
    particles.forEach(p => {
      const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
      const hue = Math.max(0, Math.min(60, 60 - speed * 10));
      
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${hue}, 80%, 55%, 0.9)`;
      ctx.fill();
    });
    
    // Temperature indicator
    ctx.fillStyle = '#f8fafc';
    ctx.font = '12px JetBrains Mono';
    ctx.fillText(`T = ${temperature}K`, 20, 30);
  }
}

// Ideal Gas Simulation
class IdealGasSimulation extends Simulation {
  constructor() {
    super('canvas-idealgas');
    this.particles = [];
    this.pistonY = 100;
  }
  
  onResize() {
    this.pistonY = this.height * 0.3;
    this.initParticles();
  }
  
  initParticles() {
    this.particles = [];
    for (let i = 0; i < 40; i++) {
      this.particles.push({
        x: 50 + Math.random() * (this.width - 100),
        y: this.pistonY + 30 + Math.random() * (this.height - this.pistonY - 80),
        vx: (Math.random() - 0.5) * 3,
        vy: (Math.random() - 0.5) * 3,
        radius: 4
      });
    }
  }
  
  update(dt) {
    if (this.particles.length === 0) this.initParticles();
    
    // Oscillate piston
    this.pistonY = this.height * 0.3 + Math.sin(this.time * 0.5) * 40;
    
    this.particles.forEach(p => {
      p.x += p.vx * dt * 60;
      p.y += p.vy * dt * 60;
      
      // Walls
      if (p.x < 40) { p.x = 40; p.vx *= -1; }
      if (p.x > this.width - 40) { p.x = this.width - 40; p.vx *= -1; }
      if (p.y > this.height - 40) { p.y = this.height - 40; p.vy *= -1; }
      
      // Piston collision
      if (p.y < this.pistonY + 25) {
        p.y = this.pistonY + 25;
        p.vy = Math.abs(p.vy);
      }
    });
  }
  
  draw() {
    const { ctx, width, height, pistonY, particles } = this;
    
    // Container walls
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(30, pistonY);
    ctx.lineTo(30, height - 30);
    ctx.lineTo(width - 30, height - 30);
    ctx.lineTo(width - 30, pistonY);
    ctx.stroke();
    
    // Piston
    ctx.fillStyle = '#475569';
    ctx.fillRect(30, pistonY, width - 60, 20);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(width / 2 - 20, 20, 40, pistonY - 20);
    
    // Particles
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444';
      ctx.fill();
    });
    
    // Volume indicator
    const volume = height - pistonY - 50;
    ctx.fillStyle = '#f8fafc';
    ctx.font = '11px JetBrains Mono';
    ctx.fillText(`V ∝ ${(volume / 100).toFixed(2)}`, 50, height - 50);
    ctx.fillText(`P ∝ ${(100 / volume * 100).toFixed(2)}`, 50, height - 35);
  }
}

// First Law Simulation
class FirstLawSimulation extends Simulation {
  constructor() {
    super('canvas-firstlaw');
    this.heat = 50;
    this.work = 30;
  }
  
  bindControls() {
    this.bindSlider('ctrl-heat', 'val-heat', v => this.heat = v);
    this.bindSlider('ctrl-work', 'val-work', v => this.work = v);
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
  
  draw() {
    const { ctx, width, height, heat, work } = this;
    const cy = height / 2;
    
    // System box
    const boxW = 200;
    const boxH = 150;
    const boxX = width / 2 - boxW / 2;
    const boxY = cy - boxH / 2;
    
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.strokeRect(boxX, boxY, boxW, boxH);
    
    // Internal energy indicator
    const deltaU = heat - work;
    const energyHeight = Math.abs(deltaU) * 1.2;
    const energyColor = deltaU >= 0 ? '#22c55e' : '#ef4444';
    
    ctx.fillStyle = energyColor + '44';
    ctx.fillRect(boxX + 20, cy - energyHeight / 2, boxW - 40, energyHeight);
    
    ctx.fillStyle = '#f8fafc';
    ctx.font = '14px Inter';
    ctx.textAlign = 'center';
    ctx.fillText('System', width / 2, cy - 5);
    ctx.fillText(`ΔU = ${deltaU}`, width / 2, cy + 20);
    
    // Heat arrow (in from left)
    if (heat > 0) {
      const arrowLen = heat * 1.5;
      DrawUtils.arrow(ctx, boxX - arrowLen - 20, cy, boxX - 10, cy, '#ef4444', 12);
      ctx.fillStyle = '#ef4444';
      ctx.font = '12px JetBrains Mono';
      ctx.fillText(`Q = ${heat}`, boxX - arrowLen / 2 - 20, cy - 15);
    }
    
    // Work arrow (out to right)
    if (work > 0) {
      const arrowLen = work * 1.5;
      DrawUtils.arrow(ctx, boxX + boxW + 10, cy, boxX + boxW + arrowLen + 20, cy, '#3b82f6', 12);
      ctx.fillStyle = '#3b82f6';
      ctx.font = '12px JetBrains Mono';
      ctx.fillText(`W = ${work}`, boxX + boxW + arrowLen / 2 + 10, cy - 15);
    }
    
    ctx.textAlign = 'left';
    
    // Labels
    ctx.fillStyle = '#64748b';
    ctx.font = '11px Inter';
    ctx.fillText('Heat in', boxX - 80, cy + 35);
    ctx.fillText('Work out', boxX + boxW + 30, cy + 35);
  }
}

// Heat Engine Simulation
class EngineSimulation extends Simulation {
  constructor() {
    super('canvas-engine');
    this.angle = 0;
  }
  
  update(dt) {
    this.angle += dt * 2;
  }
  
  draw() {
    const { ctx, width, height, angle } = this;
    const cx = width / 2;
    
    // Hot reservoir (top)
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(cx - 100, 30, 200, 60);
    ctx.fillStyle = '#fff';
    ctx.font = '14px Inter';
    ctx.textAlign = 'center';
    ctx.fillText('Hot Reservoir (TH)', cx, 65);
    
    // Cold reservoir (bottom)
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(cx - 100, height - 90, 200, 60);
    ctx.fillStyle = '#fff';
    ctx.fillText('Cold Reservoir (TC)', cx, height - 55);
    
    // Engine
    const engineY = height / 2;
    ctx.beginPath();
    ctx.arc(cx, engineY, 50, 0, Math.PI * 2);
    ctx.fillStyle = '#475569';
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // Rotating gear indicator
    ctx.save();
    ctx.translate(cx, engineY);
    ctx.rotate(angle);
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(35 * Math.cos(i * Math.PI / 2), 35 * Math.sin(i * Math.PI / 2));
      ctx.stroke();
    }
    ctx.restore();
    
    ctx.fillStyle = '#f8fafc';
    ctx.font = '12px Inter';
    ctx.fillText('Engine', cx, engineY + 5);
    
    // Energy flow arrows
    // QH (heat from hot reservoir)
    DrawUtils.arrow(ctx, cx, 100, cx, engineY - 60, '#ef4444', 10);
    ctx.fillStyle = '#ef4444';
    ctx.font = '11px JetBrains Mono';
    ctx.fillText('QH', cx + 15, 140);
    
    // QC (heat to cold reservoir)
    DrawUtils.arrow(ctx, cx, engineY + 60, cx, height - 100, '#3b82f6', 10);
    ctx.fillStyle = '#3b82f6';
    ctx.fillText('QC', cx + 15, height - 120);
    
    // W (work output)
    DrawUtils.arrow(ctx, cx + 60, engineY, cx + 140, engineY, '#22c55e', 10);
    ctx.fillStyle = '#22c55e';
    ctx.fillText('W = QH - QC', cx + 80, engineY - 15);
    
    // Efficiency
    ctx.fillStyle = '#f8fafc';
    ctx.font = '12px JetBrains Mono';
    ctx.fillText('η = W/QH', 30, 30);
    
    ctx.textAlign = 'left';
  }
}

// Entropy Simulation
class EntropySimulation extends Simulation {
  constructor() {
    super('canvas-entropy');
    this.particles = [];
    this.mixed = false;
  }
  
  bindControls() {
    document.getElementById('btn-mix')?.addEventListener('click', () => {
      this.mixed = true;
    });
    document.getElementById('btn-separate')?.addEventListener('click', () => {
      this.mixed = false;
      this.initParticles();
    });
  }
  
  onResize() {
    this.initParticles();
  }
  
  initParticles() {
    this.particles = [];
    const count = 30;
    
    // Left side particles (red)
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: 50 + Math.random() * (this.width / 2 - 70),
        y: 50 + Math.random() * (this.height - 100),
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        type: 'red'
      });
    }
    
    // Right side particles (blue)
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: this.width / 2 + 20 + Math.random() * (this.width / 2 - 70),
        y: 50 + Math.random() * (this.height - 100),
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        type: 'blue'
      });
    }
  }
  
  update(dt) {
    if (this.particles.length === 0) this.initParticles();
    
    const barrier = !this.mixed;
    
    this.particles.forEach(p => {
      p.x += p.vx * dt * 60;
      p.y += p.vy * dt * 60;
      
      // Walls
      if (p.x < 40) { p.x = 40; p.vx *= -1; }
      if (p.x > this.width - 40) { p.x = this.width - 40; p.vx *= -1; }
      if (p.y < 40) { p.y = 40; p.vy *= -1; }
      if (p.y > this.height - 40) { p.y = this.height - 40; p.vy *= -1; }
      
      // Barrier
      if (barrier) {
        const midX = this.width / 2;
        if (p.type === 'red' && p.x > midX - 10) { p.x = midX - 10; p.vx *= -1; }
        if (p.type === 'blue' && p.x < midX + 10) { p.x = midX + 10; p.vx *= -1; }
      }
    });
  }
  
  draw() {
    const { ctx, width, height, particles, mixed } = this;
    
    // Container
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.strokeRect(30, 30, width - 60, height - 60);
    
    // Barrier
    if (!mixed) {
      ctx.fillStyle = '#475569';
      ctx.fillRect(width / 2 - 3, 30, 6, height - 60);
    }
    
    // Particles
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = p.type === 'red' ? '#ef4444' : '#3b82f6';
      ctx.fill();
    });
    
    // Entropy label
    const leftRed = particles.filter(p => p.x < width / 2 && p.type === 'red').length;
    const rightBlue = particles.filter(p => p.x >= width / 2 && p.type === 'blue').length;
    const separation = (leftRed + rightBlue) / particles.length;
    
    ctx.fillStyle = '#f8fafc';
    ctx.font = '12px JetBrains Mono';
    ctx.fillText(`Entropy: ${mixed ? 'High (mixed)' : 'Low (separated)'}`, 40, height - 50);
    ctx.fillText(`S = kB ln(Ω)`, 40, height - 35);
  }
}

// Second Law Simulation
class SecondLawSimulation extends Simulation {
  constructor() {
    super('canvas-secondlaw');
    this.hotParticles = [];
    this.coldParticles = [];
  }
  
  onResize() {
    this.initParticles();
  }
  
  onReset() {
    this.initParticles();
  }
  
  initParticles() {
    this.hotParticles = [];
    this.coldParticles = [];
    
    // Hot particles (left, fast)
    for (let i = 0; i < 30; i++) {
      const speed = 3 + Math.random() * 2;
      const angle = Math.random() * Math.PI * 2;
      this.hotParticles.push({
        x: 50 + Math.random() * (this.width / 2 - 70),
        y: 50 + Math.random() * (this.height - 100),
        vx: speed * Math.cos(angle),
        vy: speed * Math.sin(angle)
      });
    }
    
    // Cold particles (right, slow)
    for (let i = 0; i < 30; i++) {
      const speed = 0.5 + Math.random() * 1;
      const angle = Math.random() * Math.PI * 2;
      this.coldParticles.push({
        x: this.width / 2 + 20 + Math.random() * (this.width / 2 - 70),
        y: 50 + Math.random() * (this.height - 100),
        vx: speed * Math.cos(angle),
        vy: speed * Math.sin(angle)
      });
    }
  }
  
  update(dt) {
    if (this.hotParticles.length === 0) this.initParticles();
    
    const allParticles = [...this.hotParticles, ...this.coldParticles];
    
    allParticles.forEach(p => {
      p.x += p.vx * dt * 60;
      p.y += p.vy * dt * 60;
      
      // Walls
      if (p.x < 40) { p.x = 40; p.vx *= -1; }
      if (p.x > this.width - 40) { p.x = this.width - 40; p.vx *= -1; }
      if (p.y < 40) { p.y = 40; p.vy *= -1; }
      if (p.y > this.height - 40) { p.y = this.height - 40; p.vy *= -1; }
    });
    
    // Simple collision detection for energy transfer
    for (let i = 0; i < this.hotParticles.length; i++) {
      for (let j = 0; j < this.coldParticles.length; j++) {
        const h = this.hotParticles[i];
        const c = this.coldParticles[j];
        const dx = h.x - c.x;
        const dy = h.y - c.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < 10) {
          // Exchange velocities (simplified)
          const hvx = h.vx, hvy = h.vy;
          h.vx = c.vx * 0.9 + hvx * 0.1;
          h.vy = c.vy * 0.9 + hvy * 0.1;
          c.vx = hvx * 0.9 + c.vx * 0.1;
          c.vy = hvy * 0.9 + c.vy * 0.1;
        }
      }
    }
  }
  
  draw() {
    const { ctx, width, height, hotParticles, coldParticles } = this;
    
    // Container
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.strokeRect(30, 30, width - 60, height - 60);
    
    // Draw particles with color based on speed
    const drawParticle = (p) => {
      const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
      const hue = Math.max(0, Math.min(60, 60 - speed * 12));
      
      ctx.beginPath();
      ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${hue}, 80%, 55%, 0.9)`;
      ctx.fill();
    };
    
    hotParticles.forEach(drawParticle);
    coldParticles.forEach(drawParticle);
    
    // Calculate average speeds
    const avgHotSpeed = hotParticles.reduce((sum, p) => sum + Math.sqrt(p.vx*p.vx + p.vy*p.vy), 0) / hotParticles.length;
    const avgColdSpeed = coldParticles.reduce((sum, p) => sum + Math.sqrt(p.vx*p.vx + p.vy*p.vy), 0) / coldParticles.length;
    
    // Labels
    ctx.fillStyle = '#f8fafc';
    ctx.font = '11px JetBrains Mono';
    ctx.fillText(`Hot avg: ${avgHotSpeed.toFixed(2)}`, 40, 25);
    ctx.fillText(`Cold avg: ${avgColdSpeed.toFixed(2)}`, width - 120, 25);
    
    ctx.font = '12px Inter';
    ctx.fillText('Heat flows from hot to cold (never reverse)', 40, height - 35);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.thermoPresentation = new ThermoPresentationController();
});

