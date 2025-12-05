/**
 * Fluid Dynamics - Interactive Simulations
 */

class FluidsPresentationController {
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
    document.getElementById('current-slide').textContent = this.currentSlide + 1;
    document.getElementById('total-slides').textContent = this.totalSlides;
    
    document.querySelectorAll('.progress-dot').forEach((dot, i) => {
      dot.classList.remove('active', 'completed');
      if (i === this.currentSlide) dot.classList.add('active');
      else if (i < this.currentSlide) dot.classList.add('completed');
    });
    
    document.getElementById('btn-prev').disabled = this.currentSlide === 0;
    document.getElementById('btn-next').disabled = this.currentSlide === this.totalSlides - 1;
  }
  
  activateCurrentSlide() {
    window.simulationManager?.activate(this.currentSlide + 1);
  }
  
  initSimulations() {
    const sims = {
      2: new PressureSimulation(),
      3: new BuoyancySimulation(),
      4: new BernoulliSimulation(),
      5: new ViscositySimulation(),
      6: new FlowSimulation(),
      7: new SurfaceTensionSimulation()
    };
    Object.entries(sims).forEach(([id, sim]) => {
      window.simulationManager.register(parseInt(id), sim);
    });
  }
}

// Pressure Simulation
class PressureSimulation extends Simulation {
  constructor() {
    super('canvas-pressure');
    this.density = 1000;
  }
  
  bindControls() {
    const slider = document.getElementById('ctrl-density');
    const val = document.getElementById('val-density');
    if (slider) {
      slider.addEventListener('input', e => {
        this.density = parseFloat(e.target.value);
        if (val) val.textContent = e.target.value;
      });
    }
  }
  
  draw() {
    const { ctx, width, height, density, time } = this;
    const waterTop = 60;
    const waterBottom = height - 40;
    const waterHeight = waterBottom - waterTop;
    
    // Tank walls
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(100, 40);
    ctx.lineTo(100, waterBottom);
    ctx.lineTo(width - 100, waterBottom);
    ctx.lineTo(width - 100, 40);
    ctx.stroke();
    
    // Water with gradient
    const waterGrad = ctx.createLinearGradient(0, waterTop, 0, waterBottom);
    waterGrad.addColorStop(0, 'rgba(59, 130, 246, 0.3)');
    waterGrad.addColorStop(1, 'rgba(59, 130, 246, 0.7)');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(104, waterTop, width - 208, waterHeight);
    
    // Pressure indicators at different depths
    const depths = [0.2, 0.5, 0.8];
    const g = 9.8;
    const P0 = 101325; // Atmospheric pressure
    
    depths.forEach(d => {
      const y = waterTop + d * waterHeight;
      const h = d * waterHeight / 100; // Convert to meters (scaled)
      const P = P0 + density * g * h * 10; // Scaled pressure
      const Pgauge = density * g * h * 10;
      
      // Pressure arrow (size proportional to pressure)
      const arrowLen = 20 + Pgauge / 500;
      
      // Left side
      DrawUtils.arrow(ctx, 104, y, 104 - arrowLen, y, '#ef4444', 6);
      // Right side
      DrawUtils.arrow(ctx, width - 104, y, width - 104 + arrowLen, y, '#ef4444', 6);
      
      // Depth label
      ctx.fillStyle = '#f8fafc';
      ctx.font = '10px JetBrains Mono';
      ctx.fillText(`${(d * 100).toFixed(0)}%`, 110, y + 4);
      ctx.fillText(`P = ${(Pgauge / 1000).toFixed(1)} kPa`, width - 95, y + 4);
    });
    
    // Animated particles to show pressure
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    for (let i = 0; i < 30; i++) {
      const baseY = waterTop + (i / 30) * waterHeight;
      const x = 120 + ((i * 37 + time * 50) % (width - 240));
      const y = baseY + Math.sin(time * 3 + i) * 3;
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Labels
    ctx.fillStyle = '#64748b';
    ctx.font = '11px Inter';
    ctx.fillText('Surface', 110, waterTop - 10);
    ctx.fillText(`Density: ${density} kg/m3`, 10, 25);
  }
}

// Buoyancy Simulation
class BuoyancySimulation extends Simulation {
  constructor() {
    super('canvas-buoyancy');
    this.objDensity = 800;
    this.objectY = 0;
    this.objectVY = 0;
  }
  
  bindControls() {
    const slider = document.getElementById('ctrl-objdensity');
    const val = document.getElementById('val-objdensity');
    if (slider) {
      slider.addEventListener('input', e => {
        this.objDensity = parseFloat(e.target.value);
        if (val) val.textContent = e.target.value;
      });
    }
  }
  
  onResize() {
    this.objectY = this.height / 2;
  }
  
  update(dt) {
    const waterDensity = 1000;
    const waterTop = 80;
    const waterBottom = this.height - 40;
    const objSize = 60;
    const objBottom = this.objectY + objSize / 2;
    const objTop = this.objectY - objSize / 2;
    
    // Calculate submerged fraction
    let submergedFraction = 0;
    if (objBottom > waterTop && objTop < waterBottom) {
      const submergedTop = Math.max(objTop, waterTop);
      const submergedBottom = Math.min(objBottom, waterBottom);
      submergedFraction = (submergedBottom - submergedTop) / objSize;
    }
    
    // Forces
    const g = 300;
    const weight = this.objDensity * g;
    const buoyancy = waterDensity * g * submergedFraction;
    const netForce = weight - buoyancy;
    
    // Damping in water
    const damping = submergedFraction > 0 ? 0.95 : 0.99;
    
    this.objectVY += netForce * dt * 0.001;
    this.objectVY *= damping;
    this.objectY += this.objectVY;
    
    // Boundaries
    if (this.objectY > waterBottom - objSize / 2) {
      this.objectY = waterBottom - objSize / 2;
      this.objectVY = 0;
    }
    if (this.objectY < 30 + objSize / 2) {
      this.objectY = 30 + objSize / 2;
      this.objectVY *= -0.5;
    }
  }
  
  draw() {
    const { ctx, width, height, objDensity, objectY } = this;
    const waterDensity = 1000;
    const waterTop = 80;
    const waterBottom = height - 40;
    const objSize = 60;
    
    // Tank
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.strokeRect(100, 50, width - 200, waterBottom - 30);
    
    // Water
    ctx.fillStyle = 'rgba(59, 130, 246, 0.4)';
    ctx.fillRect(102, waterTop, width - 204, waterBottom - waterTop - 2);
    
    // Water surface line
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(102, waterTop);
    ctx.lineTo(width - 102, waterTop);
    ctx.stroke();
    
    // Object
    const objX = width / 2;
    ctx.fillStyle = objDensity < waterDensity ? '#f59e0b' : '#ef4444';
    ctx.fillRect(objX - objSize / 2, objectY - objSize / 2, objSize, objSize);
    
    // Force arrows
    const arrowScale = 0.15;
    const weight = objDensity * 300 * arrowScale;
    const submergedFraction = Math.max(0, Math.min(1, 
      (Math.min(objectY + objSize / 2, waterBottom) - Math.max(objectY - objSize / 2, waterTop)) / objSize));
    const buoyancy = waterDensity * 300 * submergedFraction * arrowScale;
    
    // Weight arrow (down)
    DrawUtils.arrow(ctx, objX, objectY, objX, objectY + weight, '#ef4444', 8);
    // Buoyancy arrow (up)
    if (buoyancy > 1) {
      DrawUtils.arrow(ctx, objX, objectY, objX, objectY - buoyancy, '#22c55e', 8);
    }
    
    // Labels
    ctx.fillStyle = '#64748b';
    ctx.font = '10px JetBrains Mono';
    ctx.fillText(`Object: ${objDensity} kg/m3`, 10, 25);
    ctx.fillText(`Water: ${waterDensity} kg/m3`, 10, 45);
    
    const status = objDensity < waterDensity ? 'Floats' : objDensity > waterDensity ? 'Sinks' : 'Neutral';
    ctx.fillStyle = objDensity < waterDensity ? '#22c55e' : '#ef4444';
    ctx.font = '12px Inter';
    ctx.fillText(status, width - 80, 25);
  }
}

// Bernoulli Simulation
class BernoulliSimulation extends Simulation {
  constructor() {
    super('canvas-bernoulli');
    this.constriction = 50;
    this.particles = [];
  }
  
  bindControls() {
    const slider = document.getElementById('ctrl-constrict');
    const val = document.getElementById('val-constrict');
    if (slider) {
      slider.addEventListener('input', e => {
        this.constriction = parseFloat(e.target.value);
        if (val) val.textContent = e.target.value;
      });
    }
  }
  
  onResize() {
    this.particles = [];
    for (let i = 0; i < 80; i++) {
      this.particles.push({
        x: Math.random() * this.width,
        y: this.height / 2 + (Math.random() - 0.5) * 60
      });
    }
  }
  
  update(dt) {
    const cx = this.width / 2;
    const constrictionWidth = 150;
    const normalWidth = 80;
    const constricted = normalWidth * (1 - this.constriction / 100);
    
    this.particles.forEach(p => {
      // Base velocity
      let vx = 100;
      
      // Speed up in constriction (continuity equation)
      const distFromCenter = Math.abs(p.x - cx);
      if (distFromCenter < constrictionWidth) {
        const localWidth = this.getPipeRadius(p.x);
        const speedup = normalWidth / localWidth;
        vx *= speedup;
      }
      
      p.x += vx * dt;
      
      // Wrap around
      if (p.x > this.width + 10) {
        p.x = -10;
        p.y = this.height / 2 + (Math.random() - 0.5) * 60;
      }
      
      // Constrain to pipe
      const pipeRadius = this.getPipeRadius(p.x);
      const distFromCenterY = p.y - this.height / 2;
      if (Math.abs(distFromCenterY) > pipeRadius - 5) {
        p.y = this.height / 2 + Math.sign(distFromCenterY) * (pipeRadius - 5);
      }
    });
  }
  
  getPipeRadius(x) {
    const cx = this.width / 2;
    const constrictionWidth = 150;
    const normalWidth = 80;
    const constricted = normalWidth * (1 - this.constriction / 100);
    
    const distFromCenter = Math.abs(x - cx);
    if (distFromCenter > constrictionWidth) return normalWidth;
    
    const t = 1 - distFromCenter / constrictionWidth;
    return normalWidth - (normalWidth - constricted) * Math.pow(t, 2);
  }
  
  draw() {
    const { ctx, width, height, constriction, particles } = this;
    const cy = height / 2;
    
    // Pipe outline
    ctx.beginPath();
    ctx.moveTo(0, cy - 80);
    for (let x = 0; x <= width; x += 5) {
      ctx.lineTo(x, cy - this.getPipeRadius(x));
    }
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(0, cy + 80);
    for (let x = 0; x <= width; x += 5) {
      ctx.lineTo(x, cy + this.getPipeRadius(x));
    }
    ctx.stroke();
    
    // Particles
    particles.forEach(p => {
      const localRadius = this.getPipeRadius(p.x);
      const speedup = 80 / localRadius;
      const hue = 200 + speedup * 30; // Color by speed
      
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${hue}, 70%, 50%, 0.8)`;
      ctx.fill();
    });
    
    // Pressure indicators
    const positions = [80, width / 2, width - 80];
    positions.forEach(x => {
      const radius = this.getPipeRadius(x);
      const velocity = 80 / radius;
      const pressure = 1 - velocity * velocity * 0.01; // Simplified
      
      // Pressure bar
      const barHeight = pressure * 40;
      ctx.fillStyle = 'rgba(239, 68, 68, 0.5)';
      ctx.fillRect(x - 10, cy + this.getPipeRadius(x) + 10, 20, barHeight);
      
      ctx.fillStyle = '#64748b';
      ctx.font = '9px Inter';
      ctx.textAlign = 'center';
      ctx.fillText('P', x, cy + this.getPipeRadius(x) + barHeight + 20);
    });
    
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f8fafc';
    ctx.font = '10px Inter';
    ctx.fillText('Fast = Low P', width / 2 - 35, 25);
  }
}

// Viscosity Simulation
class ViscositySimulation extends Simulation {
  constructor() {
    super('canvas-viscosity');
    this.viscosity = 50;
    this.balls = [];
  }
  
  bindControls() {
    const slider = document.getElementById('ctrl-viscosity');
    const val = document.getElementById('val-viscosity');
    if (slider) {
      slider.addEventListener('input', e => {
        this.viscosity = parseFloat(e.target.value);
        if (val) val.textContent = e.target.value;
        this.resetBalls();
      });
    }
  }
  
  onResize() {
    this.resetBalls();
  }
  
  resetBalls() {
    this.balls = [];
    for (let i = 0; i < 5; i++) {
      this.balls.push({
        x: 80 + i * 60,
        y: 60,
        vy: 0,
        size: 15 + i * 3
      });
    }
  }
  
  update(dt) {
    const g = 200;
    const dragCoeff = this.viscosity / 10;
    
    this.balls.forEach(ball => {
      // Gravity
      ball.vy += g * dt;
      
      // Viscous drag: F = -6πμrv (Stokes drag)
      const drag = dragCoeff * ball.size * ball.vy * 0.01;
      ball.vy -= drag * dt;
      
      ball.y += ball.vy * dt;
      
      // Reset at bottom
      if (ball.y > this.height - 40) {
        ball.y = 60;
        ball.vy = 0;
      }
    });
  }
  
  draw() {
    const { ctx, width, height, viscosity, balls } = this;
    
    // Container
    ctx.fillStyle = `rgba(59, 130, 246, ${0.1 + viscosity * 0.005})`;
    ctx.fillRect(50, 50, width - 100, height - 90);
    
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.strokeRect(50, 50, width - 100, height - 90);
    
    // Balls
    balls.forEach((ball, i) => {
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.size, 0, Math.PI * 2);
      ctx.fillStyle = `hsl(${30 + i * 20}, 70%, 50%)`;
      ctx.fill();
      
      // Velocity indicator
      if (ball.vy > 5) {
        const vScale = 0.1;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(ball.x, ball.y);
        ctx.lineTo(ball.x, ball.y + ball.vy * vScale);
        ctx.stroke();
      }
    });
    
    // Labels
    ctx.fillStyle = '#64748b';
    ctx.font = '10px Inter';
    ctx.fillText(viscosity < 30 ? 'Low viscosity (like water)' : 
                 viscosity > 70 ? 'High viscosity (like honey)' : 'Medium viscosity', 
                 10, 30);
    
    ctx.fillText('Larger objects fall faster (terminal velocity)', 10, height - 15);
  }
}

// Flow Simulation
class FlowSimulation extends Simulation {
  constructor() {
    super('canvas-flow');
    this.flowVel = 30;
    this.particles = [];
  }
  
  bindControls() {
    const slider = document.getElementById('ctrl-flowvel');
    const val = document.getElementById('val-flowvel');
    if (slider) {
      slider.addEventListener('input', e => {
        this.flowVel = parseFloat(e.target.value);
        if (val) val.textContent = e.target.value;
      });
    }
  }
  
  onResize() {
    this.particles = [];
    for (let i = 0; i < 150; i++) {
      this.particles.push({
        x: Math.random() * this.width,
        y: 60 + Math.random() * (this.height - 120),
        offset: Math.random() * 100
      });
    }
  }
  
  update(dt) {
    const isTurbulent = this.flowVel > 60;
    
    this.particles.forEach(p => {
      const baseVel = this.flowVel * 2;
      
      if (isTurbulent) {
        // Turbulent - add random fluctuations
        p.x += (baseVel + (Math.random() - 0.5) * baseVel) * dt;
        p.y += (Math.random() - 0.5) * this.flowVel * dt;
      } else {
        // Laminar - smooth parallel flow
        p.x += baseVel * dt;
      }
      
      // Wrap
      if (p.x > this.width + 10) {
        p.x = -10;
        p.y = 60 + Math.random() * (this.height - 120);
      }
      
      // Boundaries
      if (p.y < 60) p.y = 60;
      if (p.y > this.height - 60) p.y = this.height - 60;
    });
  }
  
  draw() {
    const { ctx, width, height, flowVel, particles } = this;
    const isTurbulent = flowVel > 60;
    
    // Pipe
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 50, width, height - 100);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 50);
    ctx.lineTo(width, 50);
    ctx.moveTo(0, height - 50);
    ctx.lineTo(width, height - 50);
    ctx.stroke();
    
    // Obstacle
    ctx.beginPath();
    ctx.arc(width * 0.3, height / 2, 30, 0, Math.PI * 2);
    ctx.fillStyle = '#475569';
    ctx.fill();
    
    // Particles
    ctx.fillStyle = isTurbulent ? '#ef4444' : '#3b82f6';
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
      ctx.fill();
    });
    
    // Reynolds number indicator
    const Re = flowVel * 100; // Simplified
    ctx.fillStyle = '#f8fafc';
    ctx.font = '11px JetBrains Mono';
    ctx.fillText(`Re ~ ${Re.toFixed(0)}`, 10, 35);
    
    ctx.fillStyle = isTurbulent ? '#ef4444' : '#22c55e';
    ctx.font = '12px Inter';
    ctx.fillText(isTurbulent ? 'TURBULENT' : 'LAMINAR', width - 100, 35);
  }
}

// Surface Tension Simulation
class SurfaceTensionSimulation extends Simulation {
  constructor() {
    super('canvas-surface');
    this.tension = 70;
    this.drops = [];
  }
  
  bindControls() {
    const slider = document.getElementById('ctrl-tension');
    const val = document.getElementById('val-tension');
    if (slider) {
      slider.addEventListener('input', e => {
        this.tension = parseFloat(e.target.value);
        if (val) val.textContent = e.target.value;
      });
    }
  }
  
  onResize() {
    this.drops = [];
    const numDrops = 5;
    for (let i = 0; i < numDrops; i++) {
      this.drops.push({
        x: 100 + i * ((this.width - 200) / (numDrops - 1)),
        y: this.height / 2,
        baseRadius: 20 + i * 8
      });
    }
  }
  
  draw() {
    const { ctx, width, height, tension, drops, time } = this;
    
    // Surface
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(50, height / 2 + 50, width - 100, 60);
    
    // Drops
    drops.forEach((drop, i) => {
      // Shape depends on tension - high tension = more spherical
      const flatness = 1 - tension / 100;
      const rx = drop.baseRadius * (1 + flatness * 0.5);
      const ry = drop.baseRadius * (1 - flatness * 0.3);
      
      // Slight oscillation
      const osc = Math.sin(time * 2 + i) * (1 - tension / 100) * 3;
      
      // Drop
      ctx.beginPath();
      ctx.ellipse(drop.x, drop.y + osc, rx, ry, 0, 0, Math.PI * 2);
      
      const gradient = ctx.createRadialGradient(
        drop.x - rx * 0.3, drop.y - ry * 0.3, 0,
        drop.x, drop.y, rx
      );
      gradient.addColorStop(0, 'rgba(59, 130, 246, 0.9)');
      gradient.addColorStop(1, 'rgba(59, 130, 246, 0.5)');
      ctx.fillStyle = gradient;
      ctx.fill();
      
      // Highlight
      ctx.beginPath();
      ctx.ellipse(drop.x - rx * 0.3, drop.y - ry * 0.3 + osc, rx * 0.2, ry * 0.15, -0.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.fill();
    });
    
    // Surface tension vectors on largest drop
    const lastDrop = drops[drops.length - 1];
    const arrowLen = tension * 0.4;
    const angles = [0, Math.PI / 4, Math.PI / 2, 3 * Math.PI / 4, Math.PI];
    
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.6)';
    ctx.lineWidth = 1;
    angles.forEach(a => {
      const rx = lastDrop.baseRadius * 1.2;
      const sx = lastDrop.x + Math.cos(a) * rx;
      const sy = lastDrop.y + Math.sin(a) * rx * 0.7;
      const ex = sx + Math.cos(a + Math.PI) * arrowLen * 0.3;
      const ey = sy + Math.sin(a + Math.PI) * arrowLen * 0.3 * 0.7;
      
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    });
    
    // Labels
    ctx.fillStyle = '#64748b';
    ctx.font = '10px Inter';
    ctx.fillText(`Surface tension: ${tension} mN/m`, 10, 25);
    ctx.fillText(tension > 60 ? 'High tension = spherical drops' : 'Low tension = flat drops', 10, 45);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.fluidsPresentation = new FluidsPresentationController();
});

