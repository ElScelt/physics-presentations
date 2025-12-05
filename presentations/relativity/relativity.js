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
    this.earthAge = 20;  // Starting age for both twins
    this.twinAge = 20;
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
      
      // Earth twin ages at normal rate
      this.earthAge += dt * 3;
      // Traveling twin ages slower due to time dilation
      this.twinAge += dt * 3 / gamma;
      
      // Journey progress (0 to 1)
      this.journeyPhase = Math.min(1, this.journeyPhase + dt * 0.08);
    }
  }
  
  // Helper to draw a person with visual aging
  drawPerson(x, y, age, baseColor, isEarth) {
    const { ctx } = this;
    const ageFactor = Math.max(0, Math.min(1, (age - 20) / 40));  // Age 20-60 maps to 0-1
    
    // Head - gets slightly smaller and grayer with age
    const headSize = 15 - ageFactor * 3;
    const grayAmount = Math.floor(ageFactor * 100);
    const hairColor = isEarth ? 
      `rgb(${100 + grayAmount}, ${80 + grayAmount}, ${60 + grayAmount})` :
      `rgb(${150 + grayAmount * 0.5}, ${100 + grayAmount * 0.5}, ${50 + grayAmount * 0.5})`;
    
    // Body
    ctx.fillStyle = baseColor;
    ctx.fillRect(x - 8, y - 35, 16, 35);
    
    // Head
    ctx.fillStyle = '#f5d0c5';
    ctx.beginPath();
    ctx.arc(x, y - 50, headSize, 0, Math.PI * 2);
    ctx.fill();
    
    // Hair (gets grayer)
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.arc(x, y - 53, headSize * 0.9, Math.PI, 0);
    ctx.fill();
    
    // Wrinkles (appear with age)
    if (ageFactor > 0.3) {
      ctx.strokeStyle = 'rgba(0,0,0,0.2)';
      ctx.lineWidth = 1;
      const wrinkles = Math.floor(ageFactor * 3);
      for (let i = 0; i < wrinkles; i++) {
        ctx.beginPath();
        ctx.moveTo(x - 5, y - 48 + i * 3);
        ctx.lineTo(x - 2, y - 49 + i * 3);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + 2, y - 48 + i * 3);
        ctx.lineTo(x + 5, y - 49 + i * 3);
        ctx.stroke();
      }
    }
    
    // Walking cane for older (age > 50)
    if (age > 50) {
      ctx.strokeStyle = '#8b4513';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 15, y - 20);
      ctx.lineTo(x + 20, y);
      ctx.stroke();
    }
  }
  
  draw() {
    const { ctx, width, height, twinSpeed, journeyPhase, earthAge, twinAge, journeyStarted } = this;
    const gamma = 1 / Math.sqrt(1 - (twinSpeed / 100) ** 2);
    
    const earthX = width * 0.25;
    const shipX = width * 0.75;
    const groundY = height - 50;
    
    // Background stars
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 50; i++) {
      const sx = (i * 137.5) % width;
      const sy = (i * 73.3) % (height - 100);
      ctx.beginPath();
      ctx.arc(sx, sy, Math.random() * 1.5 + 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Earth
    ctx.beginPath();
    ctx.arc(earthX, groundY - 20, 35, 0, Math.PI * 2);
    const earthGrad = ctx.createRadialGradient(earthX - 10, groundY - 30, 5, earthX, groundY - 20, 35);
    earthGrad.addColorStop(0, '#60a5fa');
    earthGrad.addColorStop(1, '#1e40af');
    ctx.fillStyle = earthGrad;
    ctx.fill();
    
    // Earth continents hint
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(earthX - 5, groundY - 25, 10, 8, 0.3, 0, Math.PI * 2);
    ctx.fill();
    
    // Destination planet (far right when journey active)
    if (journeyStarted) {
      const destX = width - 50;
      const destY = 80;
      ctx.beginPath();
      ctx.arc(destX, destY, 25, 0, Math.PI * 2);
      const destGrad = ctx.createRadialGradient(destX - 5, destY - 8, 3, destX, destY, 25);
      destGrad.addColorStop(0, '#fca5a5');
      destGrad.addColorStop(1, '#991b1b');
      ctx.fillStyle = destGrad;
      ctx.fill();
      ctx.fillStyle = '#64748b';
      ctx.font = '10px Inter';
      ctx.textAlign = 'center';
      ctx.fillText('Destination', destX, destY + 40);
    }
    
    // Draw Earth twin (always on Earth, visibly ages)
    const earthTwinAge = journeyStarted ? earthAge : 20;
    this.drawPerson(earthX, groundY, earthTwinAge, '#3b82f6', true);
    
    // Spaceship trajectory
    if (journeyStarted) {
      // Calculate ship position along arc
      const startX = earthX + 60;
      const startY = groundY - 40;
      const endX = width - 80;
      const endY = 100;
      const midX = (startX + endX) / 2;
      const midY = Math.min(startY, endY) - 80;
      
      // Bezier curve position
      const t = journeyPhase < 0.5 ? journeyPhase * 2 : 2 - journeyPhase * 2;
      const shipPosX = (1 - t) * (1 - t) * startX + 2 * (1 - t) * t * midX + t * t * (journeyPhase < 0.5 ? endX : startX);
      const shipPosY = (1 - t) * (1 - t) * startY + 2 * (1 - t) * t * midY + t * t * (journeyPhase < 0.5 ? endY : startY);
      
      // Draw trajectory path
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.3)';
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(midX, midY, endX, endY);
      ctx.stroke();
      ctx.setLineDash([]);
      
      // Spaceship
      ctx.save();
      ctx.translate(shipPosX, shipPosY);
      const angle = journeyPhase < 0.5 ? -0.5 : 0.5;
      ctx.rotate(angle);
      
      // Rocket body
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(0, -25);
      ctx.lineTo(-15, 15);
      ctx.lineTo(0, 8);
      ctx.lineTo(15, 15);
      ctx.closePath();
      ctx.fill();
      
      // Window
      ctx.fillStyle = '#60a5fa';
      ctx.beginPath();
      ctx.arc(0, -5, 6, 0, Math.PI * 2);
      ctx.fill();
      
      // Flame
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(-8, 15);
      ctx.lineTo(0, 35 + Math.sin(this.time * 20) * 5);
      ctx.lineTo(8, 15);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(-4, 15);
      ctx.lineTo(0, 28 + Math.sin(this.time * 25) * 3);
      ctx.lineTo(4, 15);
      ctx.fill();
      
      ctx.restore();
      
      // Draw traveling twin inside ship (shown in window, younger)
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(shipPosX, shipPosY - 5, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Draw traveling twin on ground (at start/end)
    if (!journeyStarted || journeyPhase >= 1) {
      const travelTwinAge = journeyStarted ? twinAge : 20;
      this.drawPerson(shipX - 30, groundY, travelTwinAge, '#f59e0b', false);
    }
    
    // Labels and ages
    ctx.fillStyle = '#f8fafc';
    ctx.font = '13px Inter';
    ctx.textAlign = 'center';
    
    ctx.fillText('Earth Twin', earthX, groundY + 25);
    ctx.font = '11px JetBrains Mono';
    ctx.fillStyle = '#3b82f6';
    ctx.fillText(`Age: ${earthTwinAge.toFixed(1)} yrs`, earthX, groundY + 42);
    
    ctx.fillStyle = '#f8fafc';
    ctx.font = '13px Inter';
    ctx.fillText('Traveling Twin', shipX - 30, groundY + 25);
    ctx.font = '11px JetBrains Mono';
    ctx.fillStyle = '#f59e0b';
    const displayTwinAge = journeyStarted ? twinAge : 20;
    ctx.fillText(`Age: ${displayTwinAge.toFixed(1)} yrs`, shipX - 30, groundY + 42);
    
    // Journey info panel
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.fillRect(10, 10, 160, journeyStarted && journeyPhase >= 1 ? 85 : 55);
    
    ctx.fillStyle = '#f8fafc';
    ctx.font = '11px JetBrains Mono';
    ctx.fillText(`Speed: ${twinSpeed}% of c`, 20, 30);
    ctx.fillText(`γ (Lorentz): ${gamma.toFixed(3)}`, 20, 48);
    
    if (journeyStarted && journeyPhase >= 1) {
      const ageDiff = earthAge - twinAge;
      ctx.fillStyle = '#22c55e';
      ctx.fillText(`Journey complete!`, 20, 68);
      ctx.fillText(`Age difference: ${ageDiff.toFixed(1)} yrs`, 20, 85);
    }
    
    // Instructions
    if (!journeyStarted) {
      ctx.fillStyle = '#64748b';
      ctx.font = '11px Inter';
      ctx.textAlign = 'center';
      ctx.fillText('Click "Start Journey" to see time dilation in action', width / 2, height - 15);
    }
  }
}

document.addEventListener('DOMContentLoaded', () => new RelativityController());

