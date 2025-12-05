/**
 * Electromagnetism - Interactive Simulations
 */

// ============================================
// PRESENTATION CONTROLLER
// ============================================

class EMPresentationController {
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
      2: new ElectricFieldSimulation(),
      3: new CoulombSimulation(),
      4: new MagneticFieldSimulation(),
      5: new LorentzSimulation(),
      6: new InductionSimulation(),
      7: new EMWaveSimulation()
    };
    
    Object.entries(sims).forEach(([id, sim]) => {
      window.simulationManager.register(parseInt(id), sim);
    });
  }
}

// ============================================
// ELECTRIC FIELD SIMULATION
// ============================================

class ElectricFieldSimulation extends Simulation {
  constructor() {
    super('canvas-efield');
    this.q1 = 1;
    this.q2 = -1;
    this.charges = [];
  }
  
  bindControls() {
    const q1Slider = document.getElementById('ctrl-q1');
    const q1Value = document.getElementById('val-q1');
    if (q1Slider) {
      q1Slider.addEventListener('input', (e) => {
        this.q1 = parseInt(e.target.value);
        if (q1Value) q1Value.textContent = this.q1 > 0 ? `+${this.q1}` : this.q1;
      });
    }
    
    const q2Slider = document.getElementById('ctrl-q2');
    const q2Value = document.getElementById('val-q2');
    if (q2Slider) {
      q2Slider.addEventListener('input', (e) => {
        this.q2 = parseInt(e.target.value);
        if (q2Value) q2Value.textContent = this.q2 > 0 ? `+${this.q2}` : this.q2;
      });
    }
  }
  
  draw() {
    const { ctx, width, height, q1, q2 } = this;
    
    const c1 = { x: width * 0.35, y: height / 2, q: q1 };
    const c2 = { x: width * 0.65, y: height / 2, q: q2 };
    
    // Draw field lines
    const numLines = 12;
    for (let i = 0; i < numLines; i++) {
      const angle = (i / numLines) * Math.PI * 2;
      this.drawFieldLine(ctx, c1, c2, angle);
    }
    
    // Draw charges
    this.drawCharge(ctx, c1.x, c1.y, c1.q);
    this.drawCharge(ctx, c2.x, c2.y, c2.q);
  }
  
  drawCharge(ctx, x, y, q) {
    const radius = 20;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = q > 0 ? '#ef4444' : '#3b82f6';
    ctx.fill();
    
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px Inter';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(q > 0 ? '+' : '-', x, y);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }
  
  drawFieldLine(ctx, c1, c2, startAngle) {
    const charges = [c1, c2].filter(c => c.q !== 0);
    if (charges.length === 0) return;
    
    // Start from positive charge or from boundary
    const posCharge = charges.find(c => c.q > 0);
    if (!posCharge) return;
    
    const startRadius = 25;
    let x = posCharge.x + startRadius * Math.cos(startAngle);
    let y = posCharge.y + startRadius * Math.sin(startAngle);
    
    ctx.beginPath();
    ctx.moveTo(x, y);
    
    const steps = 200;
    const stepSize = 3;
    
    for (let i = 0; i < steps; i++) {
      let Ex = 0, Ey = 0;
      
      charges.forEach(c => {
        const dx = x - c.x;
        const dy = y - c.y;
        const r = Math.sqrt(dx * dx + dy * dy);
        if (r < 25) return;
        
        const E = c.q / (r * r);
        Ex += E * dx / r;
        Ey += E * dy / r;
      });
      
      const E = Math.sqrt(Ex * Ex + Ey * Ey);
      if (E < 0.0001) break;
      
      x += stepSize * Ex / E;
      y += stepSize * Ey / E;
      
      if (x < 0 || x > this.width || y < 0 || y > this.height) break;
      
      // Check if reached negative charge
      const negCharge = charges.find(c => c.q < 0);
      if (negCharge) {
        const dist = Math.sqrt((x - negCharge.x) ** 2 + (y - negCharge.y) ** 2);
        if (dist < 25) break;
      }
      
      ctx.lineTo(x, y);
    }
    
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

// ============================================
// COULOMB SIMULATION
// ============================================

class CoulombSimulation extends Simulation {
  constructor() {
    super('canvas-coulomb');
    this.charges = [
      { x: 0, y: 0, q: 1, vx: 0, vy: 0 },
      { x: 0, y: 0, q: -1, vx: 0, vy: 0 }
    ];
    this.trails = [[], []];
  }
  
  onResize() {
    this.resetCharges();
  }
  
  onReset() {
    this.resetCharges();
  }
  
  resetCharges() {
    const cx = this.width / 2;
    const cy = this.height / 2;
    // Start in circular orbit around center of mass
    const separation = 100;
    const orbitalV = 1.2;
    this.charges = [
      { x: cx - separation/2, y: cy, q: 1, vx: 0, vy: orbitalV },
      { x: cx + separation/2, y: cy, q: -1, vx: 0, vy: -orbitalV }
    ];
    this.trails = [[], []];
  }
  
  update(dt) {
    if (!this.width || this.charges[0].x === 0) this.resetCharges();
    
    const k = 3000;  // Reduced for more stable orbits
    const damping = 0.999;  // Very slight damping
    const maxVel = 8;  // Cap velocity
    const minDist = 25;  // Minimum distance
    const [c1, c2] = this.charges;
    
    const dx = c2.x - c1.x;
    const dy = c2.y - c1.y;
    const r = Math.sqrt(dx * dx + dy * dy);
    
    // Softened force to prevent singularity
    const softR = Math.max(r, minDist);
    const F = k * c1.q * c2.q / (softR * softR);
    const fx = F * dx / softR;
    const fy = F * dy / softR;
    
    // Apply forces (opposite charges attract)
    c1.vx += fx * dt * 60;
    c1.vy += fy * dt * 60;
    c2.vx -= fx * dt * 60;
    c2.vy -= fy * dt * 60;
    
    // Apply damping
    c1.vx *= damping;
    c1.vy *= damping;
    c2.vx *= damping;
    c2.vy *= damping;
    
    // Cap velocities
    const v1 = Math.sqrt(c1.vx * c1.vx + c1.vy * c1.vy);
    const v2 = Math.sqrt(c2.vx * c2.vx + c2.vy * c2.vy);
    if (v1 > maxVel) {
      c1.vx *= maxVel / v1;
      c1.vy *= maxVel / v1;
    }
    if (v2 > maxVel) {
      c2.vx *= maxVel / v2;
      c2.vy *= maxVel / v2;
    }
    
    c1.x += c1.vx;
    c1.y += c1.vy;
    c2.x += c2.vx;
    c2.y += c2.vy;
    
    // Soft boundary - apply restoring force if charges stray too far
    const cx = this.width / 2;
    const cy = this.height / 2;
    const boundaryRadius = Math.min(this.width, this.height) * 0.4;
    
    [c1, c2].forEach(c => {
      const distFromCenter = Math.sqrt((c.x - cx) ** 2 + (c.y - cy) ** 2);
      if (distFromCenter > boundaryRadius) {
        const restore = 0.1 * (distFromCenter - boundaryRadius);
        c.vx -= ((c.x - cx) / distFromCenter) * restore;
        c.vy -= ((c.y - cy) / distFromCenter) * restore;
      }
    });
    
    // Record trails
    this.trails[0].push({ x: c1.x, y: c1.y });
    this.trails[1].push({ x: c2.x, y: c2.y });
    if (this.trails[0].length > 150) this.trails[0].shift();
    if (this.trails[1].length > 150) this.trails[1].shift();
  }
  
  draw() {
    const { ctx, charges, trails, width, height } = this;
    const [c1, c2] = charges;
    const cx = width / 2;
    const cy = height / 2;
    
    // Boundary hint
    ctx.beginPath();
    ctx.arc(cx, cy, Math.min(width, height) * 0.4, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    ctx.stroke();
    
    // Trails
    if (trails[0].length > 1) {
      ctx.beginPath();
      ctx.moveTo(trails[0][0].x, trails[0][0].y);
      trails[0].forEach(p => ctx.lineTo(p.x, p.y));
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.3)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    if (trails[1].length > 1) {
      ctx.beginPath();
      ctx.moveTo(trails[1][0].x, trails[1][0].y);
      trails[1].forEach(p => ctx.lineTo(p.x, p.y));
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.3)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    
    // Force line between charges
    const dx = c2.x - c1.x;
    const dy = c2.y - c1.y;
    const r = Math.sqrt(dx * dx + dy * dy);
    
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.3)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(c1.x, c1.y);
    ctx.lineTo(c2.x, c2.y);
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Charges with glow
    [{ c: c1, color: '#ef4444', sign: '+' }, { c: c2, color: '#3b82f6', sign: '-' }].forEach(({ c, color, sign }) => {
      // Glow
      const gradient = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, 30);
      gradient.addColorStop(0, color + '44');
      gradient.addColorStop(1, color + '00');
      ctx.beginPath();
      ctx.arc(c.x, c.y, 30, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
      
      // Charge
      ctx.beginPath();
      ctx.arc(c.x, c.y, 18, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px Inter';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sign, c.x, c.y);
    });
    
    // Force magnitude display
    const F = 3000 / (r * r);
    ctx.fillStyle = '#64748b';
    ctx.font = '10px Inter';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(`F ∝ 1/r² | r = ${r.toFixed(0)}px`, 10, height - 10);
  }
}

// ============================================
// MAGNETIC FIELD SIMULATION
// ============================================

class MagneticFieldSimulation extends Simulation {
  constructor() {
    super('canvas-bfield');
    this.current = 5;
  }
  
  bindControls() {
    const slider = document.getElementById('ctrl-current');
    const value = document.getElementById('val-current');
    if (slider) {
      slider.addEventListener('input', (e) => {
        this.current = parseFloat(e.target.value);
        if (value) value.textContent = this.current;
      });
    }
  }
  
  draw() {
    const { ctx, width, height, current, time } = this;
    const cx = width / 2;
    const cy = height / 2;
    
    // Draw wire (coming out of page)
    ctx.beginPath();
    ctx.arc(cx, cy, 25, 0, Math.PI * 2);
    ctx.fillStyle = '#475569';
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Current direction indicator
    if (current !== 0) {
      ctx.fillStyle = current > 0 ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 24px Inter';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(current > 0 ? '⊙' : '⊗', cx, cy);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    }
    
    // Magnetic field circles
    const numCircles = 8;
    const maxRadius = Math.min(width, height) / 2 - 30;
    
    for (let i = 1; i <= numCircles; i++) {
      const radius = 40 + i * 30;
      if (radius > maxRadius) break;
      
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(59, 130, 246, ${0.6 - i * 0.06})`;
      ctx.lineWidth = 2;
      ctx.stroke();
      
      // Direction arrows on circles
      if (current !== 0) {
        const numArrows = 8;
        const direction = current > 0 ? 1 : -1;
        
        for (let j = 0; j < numArrows; j++) {
          const angle = (j / numArrows) * Math.PI * 2 + time * direction * 0.5;
          const ax = cx + radius * Math.cos(angle);
          const ay = cy + radius * Math.sin(angle);
          
          const tangentAngle = angle + Math.PI / 2 * direction;
          const arrowSize = 6;
          
          ctx.beginPath();
          ctx.moveTo(
            ax + arrowSize * Math.cos(tangentAngle),
            ay + arrowSize * Math.sin(tangentAngle)
          );
          ctx.lineTo(
            ax + arrowSize * Math.cos(tangentAngle + 2.5),
            ay + arrowSize * Math.sin(tangentAngle + 2.5)
          );
          ctx.lineTo(
            ax + arrowSize * Math.cos(tangentAngle - 2.5),
            ay + arrowSize * Math.sin(tangentAngle - 2.5)
          );
          ctx.closePath();
          ctx.fillStyle = `rgba(59, 130, 246, ${0.7 - i * 0.08})`;
          ctx.fill();
        }
      }
    }
    
    // Labels
    ctx.fillStyle = '#f8fafc';
    ctx.font = '12px Inter';
    ctx.fillText('B', cx + 60, cy - 60);
    ctx.fillText('I ' + (current > 0 ? '(out)' : current < 0 ? '(in)' : '= 0'), cx - 15, cy + 50);
  }
}

// ============================================
// LORENTZ FORCE SIMULATION
// ============================================

class LorentzSimulation extends Simulation {
  constructor() {
    super('canvas-lorentz');
    this.bStrength = 5;
    this.particleVel = 3;
    this.particle = null;
    this.trail = [];
  }
  
  bindControls() {
    this.bindSlider('ctrl-bstrength', 'val-bstrength', v => { this.bStrength = v; this.resetParticle(); });
    this.bindSlider('ctrl-pvel', 'val-pvel', v => { this.particleVel = v; this.resetParticle(); });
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
    this.resetParticle();
  }
  
  onReset() {
    this.resetParticle();
  }
  
  resetParticle() {
    const cx = this.width / 2;
    const cy = this.height / 2;
    
    // Calculate expected radius: r = mv / (qB)
    const v = this.particleVel;
    const B = this.bStrength * 0.1;
    const expectedRadius = v / B * 15;  // Scaled for display
    
    // Start particle offset from center so it orbits around center
    this.particle = {
      x: cx,
      y: cy + Math.min(expectedRadius, Math.min(this.width, this.height) * 0.35),
      vx: v,  // Start moving right
      vy: 0
    };
    this.trail = [];
    this.orbitCenter = { x: cx, y: cy };
  }
  
  update(dt) {
    if (!this.particle || !this.width) {
      this.resetParticle();
      return;
    }
    
    const { particle, bStrength } = this;
    
    // Lorentz force: F = qv × B
    // With B into page (-z direction), and v in xy plane:
    // F_x = q * v_y * B (when B is negative/into page, positive charge curves right)
    // F_y = -q * v_x * B
    const q = 1;  // Positive charge
    const B = bStrength * 0.1;  // B is into page (negative z)
    
    // Cross product: v × B where B = (0, 0, -B)
    // v × B = (v_y * (-B) - 0, 0 - v_x * (-B), 0) = (-v_y*B, v_x*B, 0)
    // F = q * (v × B) = q * (-v_y*B, v_x*B)
    // But we want the particle to curve, so:
    const Fx = q * particle.vy * B;
    const Fy = -q * particle.vx * B;
    
    // Update velocity
    particle.vx += Fx * dt * 60;
    particle.vy += Fy * dt * 60;
    
    // Maintain constant speed (circular motion should preserve kinetic energy)
    const speed = Math.sqrt(particle.vx * particle.vx + particle.vy * particle.vy);
    const targetSpeed = this.particleVel;
    if (speed > 0) {
      particle.vx *= targetSpeed / speed;
      particle.vy *= targetSpeed / speed;
    }
    
    // Update position
    particle.x += particle.vx * dt * 60 * 4;
    particle.y += particle.vy * dt * 60 * 4;
    
    // Record trail
    this.trail.push({ x: particle.x, y: particle.y });
    if (this.trail.length > 600) this.trail.shift();
    
    // Soft boundary - wrap or reset if going too far off
    const margin = 50;
    if (particle.x < -margin || particle.x > this.width + margin || 
        particle.y < -margin || particle.y > this.height + margin) {
      this.resetParticle();
    }
  }
  
  draw() {
    const { ctx, width, height, particle, trail, bStrength, particleVel } = this;
    const cx = width / 2;
    const cy = height / 2;
    
    // Expected orbit circle (for reference)
    const B = bStrength * 0.1;
    const expectedRadius = particleVel / B * 15;
    const displayRadius = Math.min(expectedRadius, Math.min(width, height) * 0.4);
    
    ctx.beginPath();
    ctx.arc(cx, cy, displayRadius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.setLineDash([]);
    
    // B-field indicator (into page) - × symbols
    const gridSize = 60;
    ctx.fillStyle = 'rgba(59, 130, 246, 0.25)';
    ctx.font = '16px Inter';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    for (let x = gridSize/2; x < width; x += gridSize) {
      for (let y = gridSize/2; y < height; y += gridSize) {
        ctx.fillText('×', x, y);
      }
    }
    
    // Trail with gradient
    if (trail && trail.length > 1) {
      ctx.beginPath();
      ctx.moveTo(trail[0].x, trail[0].y);
      for (let i = 1; i < trail.length; i++) {
        ctx.lineTo(trail[i].x, trail[i].y);
      }
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.4)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    
    // Particle with glow
    if (particle) {
      // Glow
      const gradient = ctx.createRadialGradient(particle.x, particle.y, 0, particle.x, particle.y, 25);
      gradient.addColorStop(0, 'rgba(139, 92, 246, 0.5)');
      gradient.addColorStop(1, 'rgba(139, 92, 246, 0)');
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, 25, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
      
      // Particle
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, 10, 0, Math.PI * 2);
      ctx.fillStyle = '#8b5cf6';
      ctx.fill();
      
      // + sign on particle
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px Inter';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('+', particle.x, particle.y);
      
      // Velocity arrow
      const vScale = 15;
      DrawUtils.arrow(ctx, particle.x, particle.y, 
        particle.x + particle.vx * vScale, 
        particle.y + particle.vy * vScale, 
        '#22c55e', 6);
      
      // Force arrow (perpendicular to velocity, points toward center)
      const fScale = 12;
      const fx = particle.vy * bStrength * 0.1;
      const fy = -particle.vx * bStrength * 0.1;
      const fMag = Math.sqrt(fx*fx + fy*fy);
      if (fMag > 0) {
        DrawUtils.arrow(ctx, particle.x, particle.y,
          particle.x + (fx/fMag) * fScale * 2,
          particle.y + (fy/fMag) * fScale * 2,
          '#ef4444', 6);
      }
    }
    
    // Legend
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#64748b';
    ctx.font = '11px Inter';
    ctx.fillText('B (into page): ×', 10, 20);
    ctx.fillStyle = '#22c55e';
    ctx.fillText('v (velocity)', 10, 35);
    ctx.fillStyle = '#ef4444';
    ctx.fillText('F (Lorentz force)', 10, 50);
    
    // Radius formula
    ctx.fillStyle = '#64748b';
    ctx.font = '10px JetBrains Mono';
    ctx.fillText(`r = mv/qB ≈ ${displayRadius.toFixed(0)}px`, 10, height - 10);
  }
}

// ============================================
// INDUCTION SIMULATION
// ============================================

class InductionSimulation extends Simulation {
  constructor() {
    super('canvas-induction');
    this.magnetX = 0;
    this.direction = 1;
  }
  
  onResize() {
    this.magnetX = this.width / 4;
  }
  
  update(dt) {
    if (!this.width) return;
    
    this.magnetX += this.direction * 100 * dt;
    
    if (this.magnetX > this.width * 0.75) {
      this.direction = -1;
    } else if (this.magnetX < this.width * 0.25) {
      this.direction = 1;
    }
  }
  
  draw() {
    const { ctx, width, height, magnetX, direction, time } = this;
    const cy = height / 2;
    
    // Coil
    const coilX = width / 2;
    const coilW = 100;
    const coilH = 120;
    
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.rect(coilX - coilW/2, cy - coilH/2, coilW, coilH);
    ctx.stroke();
    
    // Coil windings indicator
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const y = cy - coilH/2 + (i + 1) * coilH / 6;
      ctx.beginPath();
      ctx.moveTo(coilX - coilW/2, y);
      ctx.lineTo(coilX + coilW/2, y);
      ctx.stroke();
    }
    
    // Magnet
    const magnetW = 80;
    const magnetH = 40;
    
    // N pole (red)
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(magnetX - magnetW/2, cy - magnetH/2, magnetW/2, magnetH);
    
    // S pole (blue)
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(magnetX, cy - magnetH/2, magnetW/2, magnetH);
    
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px Inter';
    ctx.textAlign = 'center';
    ctx.fillText('N', magnetX - magnetW/4, cy + 5);
    ctx.fillText('S', magnetX + magnetW/4, cy + 5);
    ctx.textAlign = 'left';
    
    // Field lines from magnet
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.4)';
    ctx.lineWidth = 1;
    for (let i = -2; i <= 2; i++) {
      const startY = cy + i * 10;
      ctx.beginPath();
      ctx.moveTo(magnetX + magnetW/2, startY);
      ctx.quadraticCurveTo(magnetX + magnetW, startY + i * 20, magnetX + magnetW/2, startY + i * 40);
      ctx.stroke();
    }
    
    // Induced current indicator
    const flux = Math.abs(coilX - magnetX);
    const emf = Math.abs(direction) * (flux < 100 ? (100 - flux) / 100 : 0);
    
    if (emf > 0.1) {
      ctx.fillStyle = '#22c55e';
      ctx.font = '12px JetBrains Mono';
      ctx.fillText(`EMF: ${emf.toFixed(2)}`, coilX - 25, cy + coilH/2 + 25);
      
      // Current flow arrows
      const currentDir = direction > 0 ? 1 : -1;
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 2;
      
      // Arrow on top
      DrawUtils.arrow(ctx, 
        coilX - coilW/2 - 10, cy - coilH/2,
        coilX - coilW/2 - 10 + currentDir * 30, cy - coilH/2,
        '#22c55e', 6);
    }
    
    // Labels
    ctx.fillStyle = '#f8fafc';
    ctx.font = '11px Inter';
    ctx.fillText('Magnet', magnetX - 25, cy - magnetH/2 - 10);
    ctx.fillText('Coil', coilX - 15, cy - coilH/2 - 10);
  }
}

// ============================================
// EM WAVE SIMULATION
// ============================================

class EMWaveSimulation extends Simulation {
  constructor() {
    super('canvas-emwave');
  }
  
  draw() {
    const { ctx, width, height, time } = this;
    const cy = height / 2;
    
    const wavelength = 150;
    const amplitude = 60;
    const k = (2 * Math.PI) / wavelength;
    const omega = 2;
    
    // Draw propagation axis
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(width, cy);
    ctx.stroke();
    ctx.setLineDash([]);
    
    // E-field (vertical oscillation)
    ctx.beginPath();
    for (let x = 0; x <= width; x += 2) {
      const y = cy + amplitude * Math.sin(k * x - omega * time);
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#8b5cf6';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // E-field vectors at intervals
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.5)';
    ctx.lineWidth = 1;
    for (let x = 30; x <= width; x += 40) {
      const Ey = amplitude * Math.sin(k * x - omega * time);
      ctx.beginPath();
      ctx.moveTo(x, cy);
      ctx.lineTo(x, cy + Ey);
      ctx.stroke();
    }
    
    // B-field (horizontal oscillation, perpendicular to E and k)
    // Represented by circles/dots going in/out of page
    for (let x = 30; x <= width; x += 40) {
      const B = Math.sin(k * x - omega * time);
      const radius = Math.abs(B) * 8;
      
      ctx.beginPath();
      ctx.arc(x, cy, radius, 0, Math.PI * 2);
      
      if (B > 0.1) {
        // Out of page - dot
        ctx.fillStyle = 'rgba(59, 130, 246, 0.7)';
        ctx.fill();
      } else if (B < -0.1) {
        // Into page - X
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.7)';
        ctx.lineWidth = 2;
        const s = radius * 0.7;
        ctx.beginPath();
        ctx.moveTo(x - s, cy - s);
        ctx.lineTo(x + s, cy + s);
        ctx.moveTo(x + s, cy - s);
        ctx.lineTo(x - s, cy + s);
        ctx.stroke();
      }
    }
    
    // Propagation direction arrow
    DrawUtils.arrow(ctx, 50, height - 40, 150, height - 40, '#f59e0b', 10);
    ctx.fillStyle = '#f59e0b';
    ctx.font = '12px Inter';
    ctx.fillText('k (propagation)', 160, height - 35);
    
    // E-field label
    ctx.fillStyle = '#8b5cf6';
    ctx.fillText('E (electric)', 50, 30);
    
    // B-field label
    ctx.fillStyle = '#3b82f6';
    ctx.fillText('B (magnetic)', 50, 50);
    
    // Wave equation
    ctx.fillStyle = '#64748b';
    ctx.font = '11px JetBrains Mono';
    ctx.fillText('E ⊥ B ⊥ k', width - 80, 30);
  }
}

// ============================================
// INITIALIZE
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  window.emPresentation = new EMPresentationController();
});

