/**
 * Special Relativity - Interactive Simulations
 */

class RelativityController {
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
    requestAnimationFrame(() => { this.initSimulations(); this.activateCurrentSlide(); });
  }
  
  createProgressDots() {
    const c = document.getElementById('progress-dots');
    if (!c) return;
    for (let i = 0; i < this.totalSlides; i++) {
      const d = document.createElement('button');
      d.className = 'progress-dot' + (i === 0 ? ' active' : '');
      d.addEventListener('click', () => this.goToSlide(i));
      c.appendChild(d);
    }
  }
  
  bindEvents() {
    document.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); this.nextSlide(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); this.prevSlide(); }
      if (e.key === ' ') { e.preventDefault(); window.simulationManager?.toggle(); }
    });
    document.getElementById('btn-next')?.addEventListener('click', () => this.nextSlide());
    document.getElementById('btn-prev')?.addEventListener('click', () => this.prevSlide());
  }
  
  nextSlide() { if (this.currentSlide < this.totalSlides - 1) this.goToSlide(this.currentSlide + 1); }
  prevSlide() { if (this.currentSlide > 0) this.goToSlide(this.currentSlide - 1); }
  
  goToSlide(i) {
    if (i === this.currentSlide) return;
    this.slides.forEach((s, j) => { s.classList.remove('active', 'prev'); if (j < i) s.classList.add('prev'); });
    this.slides[i].classList.add('active');
    this.currentSlide = i;
    this.updateUI();
    this.activateCurrentSlide();
  }
  
  updateUI() {
    document.getElementById('current-slide').textContent = this.currentSlide + 1;
    document.getElementById('total-slides').textContent = this.totalSlides;
    document.querySelectorAll('.progress-dot').forEach((d, i) => {
      d.classList.toggle('active', i === this.currentSlide);
      d.classList.toggle('completed', i < this.currentSlide);
    });
    document.getElementById('btn-prev').disabled = this.currentSlide === 0;
    document.getElementById('btn-next').disabled = this.currentSlide === this.totalSlides - 1;
  }
  
  activateCurrentSlide() { window.simulationManager?.activate(this.currentSlide + 1); }
  
  initSimulations() {
    const sims = {
      2: new GammaSimulation(),
      3: new TimeDilationSimulation(),
      4: new LengthContractionSimulation(),
      5: new RelativisticEnergySimulation(),
      6: new VelocityAdditionSimulation(),
      7: new TwinParadoxSimulation()
    };
    Object.entries(sims).forEach(([id, sim]) => window.simulationManager.register(parseInt(id), sim));
  }
}

class GammaSimulation extends Simulation {
  constructor() { super('canvas-gamma'); this.velocity = 50; }
  
  bindControls() {
    const s = document.getElementById('ctrl-velocity'), v = document.getElementById('val-velocity');
    s?.addEventListener('input', e => { this.velocity = +e.target.value; if (v) v.textContent = e.target.value; });
  }
  
  draw() {
    const { ctx, width, height, velocity } = this;
    const beta = velocity / 100;
    const gamma = 1 / Math.sqrt(1 - beta * beta);
    
    // Graph
    const graphX = 80, graphY = 40, graphW = width - 160, graphH = height - 100;
    
    // Axes
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(graphX, graphY);
    ctx.lineTo(graphX, graphY + graphH);
    ctx.lineTo(graphX + graphW, graphY + graphH);
    ctx.stroke();
    
    // Gamma curve
    ctx.beginPath();
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 3;
    for (let x = 0; x <= graphW; x++) {
      const b = x / graphW * 0.99;
      const g = 1 / Math.sqrt(1 - b * b);
      const y = graphY + graphH - (g - 1) / 9 * graphH;
      x === 0 ? ctx.moveTo(graphX + x, Math.max(graphY, y)) : ctx.lineTo(graphX + x, Math.max(graphY, y));
    }
    ctx.stroke();
    
    // Current point
    const px = graphX + beta * graphW;
    const py = graphY + graphH - (gamma - 1) / 9 * graphH;
    ctx.beginPath();
    ctx.arc(px, Math.max(graphY, py), 8, 0, Math.PI * 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
    
    // Labels
    ctx.fillStyle = '#f8fafc';
    ctx.font = '12px Inter';
    ctx.fillText('v/c', graphX + graphW / 2, graphY + graphH + 30);
    ctx.save();
    ctx.translate(30, graphY + graphH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('γ', 0, 0);
    ctx.restore();
    
    // Values
    ctx.font = '14px JetBrains Mono';
    ctx.fillStyle = '#f59e0b';
    ctx.fillText(`γ = ${gamma.toFixed(3)}`, width - 120, 30);
    ctx.fillStyle = '#64748b';
    ctx.fillText(`v = ${velocity}% c`, width - 120, 55);
    
    // Scale markers
    ctx.fillStyle = '#64748b';
    ctx.font = '10px Inter';
    for (let i = 0; i <= 10; i++) {
      ctx.fillText((i / 10).toFixed(1), graphX + i * graphW / 10 - 10, graphY + graphH + 15);
    }
    for (let i = 1; i <= 10; i++) {
      ctx.fillText(i.toString(), graphX - 20, graphY + graphH - (i - 1) / 9 * graphH + 4);
    }
  }
}

class TimeDilationSimulation extends Simulation {
  constructor() { super('canvas-timedilation'); this.speed = 80; }
  
  bindControls() {
    const s = document.getElementById('ctrl-speed'), v = document.getElementById('val-speed');
    s?.addEventListener('input', e => { this.speed = +e.target.value; if (v) v.textContent = e.target.value; });
  }
  
  draw() {
    const { ctx, width, height, speed, time } = this;
    const beta = speed / 100;
    const gamma = 1 / Math.sqrt(1 - beta * beta);
    
    const earthX = width * 0.25, shipX = width * 0.75;
    const cy = height / 2;
    
    // Earth clock
    ctx.beginPath();
    ctx.arc(earthX, cy, 60, 0, Math.PI * 2);
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 4;
    ctx.stroke();
    
    const earthAngle = time * 2;
    ctx.beginPath();
    ctx.moveTo(earthX, cy);
    ctx.lineTo(earthX + 40 * Math.sin(earthAngle), cy - 40 * Math.cos(earthAngle));
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // Ship clock (slower)
    ctx.beginPath();
    ctx.arc(shipX, cy, 60, 0, Math.PI * 2);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 4;
    ctx.stroke();
    
    const shipAngle = time * 2 / gamma;
    ctx.beginPath();
    ctx.moveTo(shipX, cy);
    ctx.lineTo(shipX + 40 * Math.sin(shipAngle), cy - 40 * Math.cos(shipAngle));
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // Labels
    ctx.fillStyle = '#3b82f6';
    ctx.font = '14px Inter';
    ctx.textAlign = 'center';
    ctx.fillText('Earth Clock', earthX, cy + 90);
    ctx.fillText(`t = ${(time * 2).toFixed(1)}s`, earthX, cy + 110);
    
    ctx.fillStyle = '#f59e0b';
    ctx.fillText('Spaceship Clock', shipX, cy + 90);
    ctx.fillText(`t' = ${(time * 2 / gamma).toFixed(1)}s`, shipX, cy + 110);
    
    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748b';
    ctx.font = '11px JetBrains Mono';
    ctx.fillText(`γ = ${gamma.toFixed(2)}`, width / 2 - 30, 30);
    ctx.fillText(`Time ratio: ${gamma.toFixed(2)}:1`, width / 2 - 50, 50);
  }
}

class LengthContractionSimulation extends Simulation {
  constructor() { super('canvas-length'); this.lspeed = 80; }
  
  bindControls() {
    const s = document.getElementById('ctrl-lspeed'), v = document.getElementById('val-lspeed');
    s?.addEventListener('input', e => { this.lspeed = +e.target.value; if (v) v.textContent = e.target.value; });
  }
  
  draw() {
    const { ctx, width, height, lspeed, time } = this;
    const beta = lspeed / 100;
    const gamma = 1 / Math.sqrt(1 - beta * beta);
    const L0 = 200, L = L0 / gamma;
    
    const restY = height * 0.35, movingY = height * 0.7;
    
    // Rest frame object
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(width / 2 - L0 / 2, restY - 25, L0, 50);
    
    // Moving object (contracted)
    const x = ((time * lspeed * 2) % (width + L)) - L / 2;
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(x, movingY - 25, L, 50);
    
    // Length indicators
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(width / 2 - L0 / 2, restY + 40);
    ctx.lineTo(width / 2 + L0 / 2, restY + 40);
    ctx.stroke();
    
    ctx.strokeStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(x, movingY + 40);
    ctx.lineTo(x + L, movingY + 40);
    ctx.stroke();
    
    // Labels
    ctx.fillStyle = '#3b82f6';
    ctx.font = '12px Inter';
    ctx.textAlign = 'center';
    ctx.fillText(`Rest length: L₀ = ${L0}px`, width / 2, restY - 40);
    
    ctx.fillStyle = '#f59e0b';
    ctx.fillText(`Contracted: L = ${L.toFixed(0)}px (${(100 / gamma).toFixed(0)}%)`, width / 2, movingY - 40);
    
    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748b';
    ctx.font = '11px JetBrains Mono';
    ctx.fillText(`v = ${lspeed}%c  γ = ${gamma.toFixed(2)}`, 10, 25);
  }
}

class RelativisticEnergySimulation extends Simulation {
  constructor() { super('canvas-energy'); this.espeed = 80; }
  
  bindControls() {
    const s = document.getElementById('ctrl-espeed'), v = document.getElementById('val-espeed');
    s?.addEventListener('input', e => { this.espeed = +e.target.value; if (v) v.textContent = e.target.value; });
  }
  
  draw() {
    const { ctx, width, height, espeed } = this;
    const beta = espeed / 100;
    const gamma = 1 / Math.sqrt(1 - beta * beta);
    
    // Energy bar chart
    const barW = 80, maxH = height - 100;
    const restE = 1, totalE = gamma, kineticE = gamma - 1;
    const scale = maxH / Math.max(5, totalE);
    
    const x1 = width * 0.3, x2 = width * 0.5, x3 = width * 0.7;
    const baseY = height - 50;
    
    // Rest energy bar
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(x1 - barW / 2, baseY - restE * scale, barW, restE * scale);
    
    // Kinetic energy bar
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(x2 - barW / 2, baseY - kineticE * scale, barW, kineticE * scale);
    
    // Total energy bar
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(x3 - barW / 2, baseY - totalE * scale, barW, totalE * scale);
    
    // Labels
    ctx.fillStyle = '#f8fafc';
    ctx.font = '12px Inter';
    ctx.textAlign = 'center';
    ctx.fillText('Rest (mc²)', x1, baseY + 25);
    ctx.fillText('Kinetic', x2, baseY + 25);
    ctx.fillText('Total (γmc²)', x3, baseY + 25);
    
    ctx.font = '11px JetBrains Mono';
    ctx.fillText('1.00', x1, baseY - restE * scale - 10);
    ctx.fillText(kineticE.toFixed(2), x2, baseY - kineticE * scale - 10);
    ctx.fillText(gamma.toFixed(2), x3, baseY - totalE * scale - 10);
    
    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748b';
    ctx.fillText(`v = ${espeed}%c`, 10, 25);
    ctx.fillText(`γ = ${gamma.toFixed(3)}`, 10, 45);
    ctx.fillText(`Energy in units of mc²`, 10, 65);
  }
}

class VelocityAdditionSimulation extends Simulation {
  constructor() { super('canvas-velocity'); this.frame = 60; this.obj = 60; }
  
  bindControls() {
    const s1 = document.getElementById('ctrl-frame'), v1 = document.getElementById('val-frame');
    s1?.addEventListener('input', e => { this.frame = +e.target.value; if (v1) v1.textContent = e.target.value; });
    const s2 = document.getElementById('ctrl-obj'), v2 = document.getElementById('val-obj');
    s2?.addEventListener('input', e => { this.obj = +e.target.value; if (v2) v2.textContent = e.target.value; });
  }
  
  draw() {
    const { ctx, width, height, frame, obj } = this;
    const v = frame / 100, w = obj / 100;
    
    // Classical addition
    const classical = (v + w) * 100;
    
    // Relativistic addition
    const relativistic = ((v + w) / (1 + v * w)) * 100;
    
    const barY1 = height * 0.35, barY2 = height * 0.55, barY3 = height * 0.75;
    const barH = 30, maxW = width - 100;
    
    // Frame velocity
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(50, barY1 - barH / 2, frame / 100 * maxW, barH);
    
    // Object velocity
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(50, barY2 - barH / 2, obj / 100 * maxW, barH);
    
    // Classical result (capped at display)
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(50, barY3 - barH / 2 - 20, Math.min(classical, 100) / 100 * maxW, barH);
    if (classical > 100) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.3)';
      ctx.fillRect(50 + maxW, barY3 - barH / 2 - 20, 30, barH);
      ctx.fillStyle = '#ef4444';
      ctx.font = '10px Inter';
      ctx.fillText('!', 50 + maxW + 10, barY3 - 15);
    }
    
    // Relativistic result
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(50, barY3 - barH / 2 + 20, relativistic / 100 * maxW, barH);
    
    // c limit line
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(50 + maxW, barY1 - 50);
    ctx.lineTo(50 + maxW, barY3 + 50);
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Labels
    ctx.fillStyle = '#f8fafc';
    ctx.font = '11px Inter';
    ctx.fillText(`Frame: ${frame}%c`, 10, barY1 + 5);
    ctx.fillText(`Object: ${obj}%c`, 10, barY2 + 5);
    ctx.fillStyle = '#ef4444';
    ctx.fillText(`Classical: ${classical.toFixed(0)}%c`, 10, barY3 - 15);
    ctx.fillStyle = '#f59e0b';
    ctx.fillText(`Relativistic: ${relativistic.toFixed(1)}%c`, 10, barY3 + 25);
    
    ctx.fillStyle = '#64748b';
    ctx.fillText('c (speed limit)', 50 + maxW + 5, barY1 - 40);
  }
}

class TwinParadoxSimulation extends Simulation {
  constructor() {
    super('canvas-twins');
    this.twinSpeed = 90;
    this.journeyPhase = 0;
    this.earthAge = 0;
    this.twinAge = 0;
    this.journeyStarted = false;
  }
  
  bindControls() {
    const s = document.getElementById('ctrl-twin'), v = document.getElementById('val-twin');
    s?.addEventListener('input', e => { this.twinSpeed = +e.target.value; if (v) v.textContent = e.target.value; });
    document.getElementById('btn-journey')?.addEventListener('click', () => this.startJourney());
  }
  
  startJourney() {
    this.journeyPhase = 0;
    this.earthAge = 25;
    this.twinAge = 25;
    this.journeyStarted = true;
  }
  
  onReset() {
    this.journeyPhase = 0;
    this.earthAge = 0;
    this.twinAge = 0;
    this.journeyStarted = false;
  }
  
  update(dt) {
    if (this.journeyStarted && this.journeyPhase < 1) {
      const gamma = 1 / Math.sqrt(1 - (this.twinSpeed / 100) ** 2);
      this.earthAge += dt * 2.5;
      this.twinAge += dt * 2.5 / gamma;
      this.journeyPhase = Math.min(1, this.journeyPhase + dt * 0.06);
    }
  }
  
  // Draw realistic Earth with continents
  drawEarth(x, y, radius) {
    const { ctx, time } = this;
    
    // Ocean base
    const earthGrad = ctx.createRadialGradient(x - radius * 0.3, y - radius * 0.3, 0, x, y, radius);
    earthGrad.addColorStop(0, '#60a5fa');
    earthGrad.addColorStop(0.5, '#3b82f6');
    earthGrad.addColorStop(1, '#1e40af');
    
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = earthGrad;
    ctx.fill();
    
    // Atmosphere glow
    ctx.beginPath();
    ctx.arc(x, y, radius + 3, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(147, 197, 253, 0.4)';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // Continents (simplified but recognizable)
    ctx.fillStyle = '#22c55e';
    const rot = time * 0.1;  // Slow rotation
    
    // North America
    ctx.beginPath();
    ctx.ellipse(x - radius * 0.3 + Math.cos(rot) * 5, y - radius * 0.3, radius * 0.35, radius * 0.25, -0.3, 0, Math.PI * 2);
    ctx.fill();
    
    // South America
    ctx.beginPath();
    ctx.ellipse(x - radius * 0.15 + Math.cos(rot) * 3, y + radius * 0.3, radius * 0.15, radius * 0.3, 0.2, 0, Math.PI * 2);
    ctx.fill();
    
    // Europe/Africa
    ctx.beginPath();
    ctx.ellipse(x + radius * 0.2 + Math.cos(rot) * 4, y - radius * 0.1, radius * 0.2, radius * 0.4, 0.1, 0, Math.PI * 2);
    ctx.fill();
    
    // Cloud wisps
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.beginPath();
    ctx.ellipse(x - radius * 0.2, y - radius * 0.5, radius * 0.4, radius * 0.1, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + radius * 0.3, y + radius * 0.3, radius * 0.3, radius * 0.08, -0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  
  // Draw Mars/destination planet
  drawMars(x, y, radius) {
    const { ctx } = this;
    
    // Mars base
    const marsGrad = ctx.createRadialGradient(x - radius * 0.3, y - radius * 0.3, 0, x, y, radius);
    marsGrad.addColorStop(0, '#fca5a5');
    marsGrad.addColorStop(0.5, '#ef4444');
    marsGrad.addColorStop(1, '#991b1b');
    
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = marsGrad;
    ctx.fill();
    
    // Surface features (darker regions)
    ctx.fillStyle = 'rgba(127, 29, 29, 0.4)';
    ctx.beginPath();
    ctx.ellipse(x - radius * 0.2, y - radius * 0.1, radius * 0.3, radius * 0.15, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + radius * 0.15, y + radius * 0.25, radius * 0.25, radius * 0.1, -0.3, 0, Math.PI * 2);
    ctx.fill();
    
    // Polar ice cap
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.beginPath();
    ctx.ellipse(x, y - radius * 0.85, radius * 0.25, radius * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  
  // Draw a person with visual aging
  drawPerson(x, y, age, color, label) {
    const { ctx } = this;
    const ageFactor = Math.max(0, Math.min(1, (age - 25) / 35));
    const scale = 1.2;
    
    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.beginPath();
    ctx.ellipse(x, y + 2, 12 * scale, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Legs
    ctx.strokeStyle = color;
    ctx.lineWidth = 4 * scale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 5 * scale, y - 20 * scale);
    ctx.lineTo(x - 6 * scale, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 5 * scale, y - 20 * scale);
    ctx.lineTo(x + 6 * scale, y);
    ctx.stroke();
    
    // Body
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y - 30 * scale, 10 * scale, 15 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Arms
    ctx.strokeStyle = '#fcd5ce';
    ctx.lineWidth = 3 * scale;
    const armAngle = ageFactor > 0.5 ? 0.3 : 0;  // Older person has bent posture
    ctx.beginPath();
    ctx.moveTo(x - 8 * scale, y - 35 * scale);
    ctx.lineTo(x - 15 * scale, y - 20 * scale + armAngle * 10);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 8 * scale, y - 35 * scale);
    ctx.lineTo(x + 15 * scale, y - 20 * scale + armAngle * 10);
    ctx.stroke();
    
    // Neck
    ctx.fillStyle = '#fcd5ce';
    ctx.fillRect(x - 3 * scale, y - 45 * scale, 6 * scale, 8 * scale);
    
    // Head
    const headSize = 12 * scale;
    ctx.beginPath();
    ctx.arc(x, y - 52 * scale, headSize, 0, Math.PI * 2);
    ctx.fillStyle = '#fcd5ce';
    ctx.fill();
    
    // Hair (gets grayer with age)
    const grayness = Math.floor(ageFactor * 180);
    const hairColor = `rgb(${60 + grayness}, ${40 + grayness}, ${20 + grayness})`;
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.arc(x, y - 55 * scale, headSize * 0.9, Math.PI, 0);
    ctx.fill();
    
    // Face features
    ctx.fillStyle = '#1e293b';
    // Eyes
    ctx.beginPath();
    ctx.arc(x - 4 * scale, y - 53 * scale, 1.5 * scale, 0, Math.PI * 2);
    ctx.arc(x + 4 * scale, y - 53 * scale, 1.5 * scale, 0, Math.PI * 2);
    ctx.fill();
    // Smile (becomes more of a line with age)
    ctx.beginPath();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.5;
    if (ageFactor < 0.5) {
      ctx.arc(x, y - 48 * scale, 3 * scale, 0.2, Math.PI - 0.2);
    } else {
      ctx.moveTo(x - 3 * scale, y - 48 * scale);
      ctx.lineTo(x + 3 * scale, y - 48 * scale);
    }
    ctx.stroke();
    
    // Wrinkles for older
    if (ageFactor > 0.3) {
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)';
      ctx.lineWidth = 1;
      const wrinkleCount = Math.floor(ageFactor * 4);
      for (let i = 0; i < wrinkleCount; i++) {
        ctx.beginPath();
        ctx.moveTo(x - 6 * scale, y - 56 * scale + i * 2);
        ctx.lineTo(x - 3 * scale, y - 57 * scale + i * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + 3 * scale, y - 57 * scale + i * 2);
        ctx.lineTo(x + 6 * scale, y - 56 * scale + i * 2);
        ctx.stroke();
      }
    }
    
    // Walking cane for very old
    if (age > 55) {
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + 18 * scale, y - 30 * scale);
      ctx.lineTo(x + 22 * scale, y);
      ctx.stroke();
      // Cane handle
      ctx.beginPath();
      ctx.arc(x + 18 * scale, y - 32 * scale, 3, 0, Math.PI, true);
      ctx.stroke();
    }
  }
  
  draw() {
    const { ctx, width, height, twinSpeed, journeyPhase, earthAge, twinAge, journeyStarted } = this;
    const gamma = 1 / Math.sqrt(1 - (twinSpeed / 100) ** 2);
    
    const earthX = width * 0.22;
    const shipX = width * 0.78;
    const groundY = height - 60;
    
    // Starfield background
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, width, height);
    
    // Stars with twinkling
    for (let i = 0; i < 80; i++) {
      const sx = (i * 137.5 + 50) % width;
      const sy = (i * 73.3 + 20) % (height - 80);
      const twinkle = 0.5 + 0.5 * Math.sin(this.time * 3 + i);
      ctx.fillStyle = `rgba(255, 255, 255, ${0.3 + twinkle * 0.7})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 0.5 + (i % 3) * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Draw Earth
    this.drawEarth(earthX, groundY - 25, 40);
    
    // Draw Mars (destination) when journey starts
    if (journeyStarted) {
      this.drawMars(width - 55, 70, 28);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px Inter';
      ctx.textAlign = 'center';
      ctx.fillText('Alpha Centauri b', width - 55, 115);
    }
    
    // Draw Earth twin (always visible, ages in real-time)
    const earthTwinAge = journeyStarted ? earthAge : 25;
    this.drawPerson(earthX + 50, groundY, earthTwinAge, '#3b82f6');
    
    // Spaceship trajectory and animation
    if (journeyStarted) {
      const startX = earthX + 80;
      const startY = groundY - 50;
      const endX = width - 90;
      const endY = 90;
      const midX = (startX + endX) / 2;
      const midY = -20;
      
      // Draw trajectory path
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.2)';
      ctx.setLineDash([8, 8]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(midX, midY, endX, endY);
      ctx.stroke();
      ctx.setLineDash([]);
      
      // Calculate ship position
      const t = journeyPhase < 0.5 ? journeyPhase * 2 : 2 - journeyPhase * 2;
      const targetX = journeyPhase < 0.5 ? endX : startX;
      const targetY = journeyPhase < 0.5 ? endY : startY;
      const shipPosX = (1 - t) * (1 - t) * startX + 2 * (1 - t) * t * midX + t * t * targetX;
      const shipPosY = (1 - t) * (1 - t) * startY + 2 * (1 - t) * t * midY + t * t * targetY;
      
      // Spaceship with rotation
      ctx.save();
      ctx.translate(shipPosX, shipPosY);
      const angle = journeyPhase < 0.5 ? -0.6 : 0.6;
      ctx.rotate(angle);
      
      // Rocket body (metallic look)
      const rocketGrad = ctx.createLinearGradient(-12, -20, 12, -20);
      rocketGrad.addColorStop(0, '#d4d4d8');
      rocketGrad.addColorStop(0.5, '#fafafa');
      rocketGrad.addColorStop(1, '#a1a1aa');
      ctx.fillStyle = rocketGrad;
      ctx.beginPath();
      ctx.moveTo(0, -30);
      ctx.lineTo(-12, 12);
      ctx.lineTo(-8, 15);
      ctx.lineTo(0, 10);
      ctx.lineTo(8, 15);
      ctx.lineTo(12, 12);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#71717a';
      ctx.lineWidth = 1;
      ctx.stroke();
      
      // Nose cone
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(0, -30);
      ctx.lineTo(-6, -18);
      ctx.lineTo(6, -18);
      ctx.closePath();
      ctx.fill();
      
      // Window
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.arc(0, -8, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0369a1';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      
      // Window reflection
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.beginPath();
      ctx.arc(-1.5, -9.5, 2, 0, Math.PI * 2);
      ctx.fill();
      
      // Fins
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(-8, 8);
      ctx.lineTo(-18, 18);
      ctx.lineTo(-8, 15);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(8, 8);
      ctx.lineTo(18, 18);
      ctx.lineTo(8, 15);
      ctx.closePath();
      ctx.fill();
      
      // Engine flame
      const flameLength = 25 + Math.sin(this.time * 25) * 8;
      const flameGrad = ctx.createLinearGradient(0, 15, 0, 15 + flameLength);
      flameGrad.addColorStop(0, '#fef3c7');
      flameGrad.addColorStop(0.3, '#fbbf24');
      flameGrad.addColorStop(0.6, '#f97316');
      flameGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = flameGrad;
      ctx.beginPath();
      ctx.moveTo(-6, 15);
      ctx.lineTo(0, 15 + flameLength);
      ctx.lineTo(6, 15);
      ctx.closePath();
      ctx.fill();
      
      ctx.restore();
    }
    
    // Draw traveling twin on ground (at start and end)
    if (!journeyStarted || journeyPhase >= 1) {
      const travelTwinAge = journeyStarted ? twinAge : 25;
      this.drawPerson(shipX - 20, groundY, travelTwinAge, '#f59e0b');
    }
    
    // Ground platform for people
    ctx.fillStyle = 'rgba(30, 41, 59, 0.8)';
    ctx.fillRect(earthX + 20, groundY + 5, 60, 8);
    ctx.fillRect(shipX - 50, groundY + 5, 60, 8);
    
    // Labels
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 12px Inter';
    ctx.textAlign = 'center';
    
    ctx.fillText('Earth Twin', earthX + 50, groundY + 30);
    ctx.font = '11px JetBrains Mono';
    ctx.fillStyle = '#60a5fa';
    ctx.fillText(`Age: ${earthTwinAge.toFixed(1)} yrs`, earthX + 50, groundY + 46);
    
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 12px Inter';
    ctx.fillText('Space Twin', shipX - 20, groundY + 30);
    ctx.font = '11px JetBrains Mono';
    ctx.fillStyle = '#fbbf24';
    const displayTwinAge = journeyStarted ? twinAge : 25;
    ctx.fillText(`Age: ${displayTwinAge.toFixed(1)} yrs`, shipX - 20, groundY + 46);
    
    // Info panel
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(8, 8, 175, journeyStarted && journeyPhase >= 1 ? 95 : 60);
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.3)';
    ctx.lineWidth = 1;
    ctx.strokeRect(8, 8, 175, journeyStarted && journeyPhase >= 1 ? 95 : 60);
    
    ctx.fillStyle = '#f8fafc';
    ctx.font = '11px JetBrains Mono';
    ctx.fillText(`Velocity: ${twinSpeed}% speed of light`, 16, 28);
    ctx.fillText(`γ (Lorentz factor): ${gamma.toFixed(3)}`, 16, 46);
    
    if (journeyStarted && journeyPhase >= 1) {
      const ageDiff = earthAge - twinAge;
      ctx.fillStyle = '#22c55e';
      ctx.font = 'bold 11px Inter';
      ctx.fillText('Journey Complete!', 16, 66);
      ctx.font = '11px JetBrains Mono';
      ctx.fillText(`Time dilation: ${ageDiff.toFixed(1)} years`, 16, 84);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px Inter';
      ctx.fillText('Earth twin aged faster!', 16, 98);
    }
    
    // Instructions
    if (!journeyStarted) {
      ctx.fillStyle = '#64748b';
      ctx.font = '11px Inter';
      ctx.textAlign = 'center';
      ctx.fillText('Press "Start Journey" to observe time dilation', width / 2, height - 12);
    }
  }
}

document.addEventListener('DOMContentLoaded', () => new RelativityController());

