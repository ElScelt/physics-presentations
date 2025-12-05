/**
 * Quantum Mechanics - Interactive Simulations
 */

class QuantumPresentationController {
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
      2: new WaveFunctionSimulation(),
      3: new UncertaintySimulation(),
      4: new DoubleSlitSimulation(),
      5: new TunnelingSimulation(),
      6: new SuperpositionQSimulation(),
      7: new QuantizationSimulation()
    };
    Object.entries(sims).forEach(([id, sim]) => {
      window.simulationManager.register(parseInt(id), sim);
    });
  }
}

// Wave Function Simulation
class WaveFunctionSimulation extends Simulation {
  constructor() {
    super('canvas-wavefunction');
    this.n = 1;
  }
  
  bindControls() {
    const slider = document.getElementById('ctrl-nlevel');
    const value = document.getElementById('val-nlevel');
    if (slider) {
      slider.addEventListener('input', (e) => {
        this.n = parseInt(e.target.value);
        if (value) value.textContent = this.n;
      });
    }
  }
  
  draw() {
    const { ctx, width, height, n, time } = this;
    const cy = height / 2;
    const boxStart = 50;
    const boxEnd = width - 50;
    const boxWidth = boxEnd - boxStart;
    
    // Box walls
    ctx.fillStyle = '#334155';
    ctx.fillRect(boxStart - 5, cy - 100, 5, 200);
    ctx.fillRect(boxEnd, cy - 100, 5, 200);
    
    // Wave function
    ctx.beginPath();
    for (let x = boxStart; x <= boxEnd; x++) {
      const xi = (x - boxStart) / boxWidth;
      const psi = Math.sin(n * Math.PI * xi) * Math.cos(n * time * 2);
      const y = cy - psi * 80;
      x === boxStart ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // Probability density
    ctx.beginPath();
    for (let x = boxStart; x <= boxEnd; x++) {
      const xi = (x - boxStart) / boxWidth;
      const psi = Math.sin(n * Math.PI * xi);
      const prob = psi * psi;
      const y = cy + 20 + prob * 60;
      x === boxStart ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#8b5cf6';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Fill probability
    ctx.beginPath();
    ctx.moveTo(boxStart, cy + 20);
    for (let x = boxStart; x <= boxEnd; x++) {
      const xi = (x - boxStart) / boxWidth;
      const psi = Math.sin(n * Math.PI * xi);
      const prob = psi * psi;
      ctx.lineTo(x, cy + 20 + prob * 60);
    }
    ctx.lineTo(boxEnd, cy + 20);
    ctx.closePath();
    ctx.fillStyle = 'rgba(139, 92, 246, 0.2)';
    ctx.fill();
    
    // Labels
    ctx.fillStyle = '#06b6d4';
    ctx.font = '12px Inter';
    ctx.fillText('ψ(x)', boxStart + 10, cy - 90);
    ctx.fillStyle = '#8b5cf6';
    ctx.fillText('|ψ|²', boxStart + 10, cy + 90);
  }
}

// Uncertainty Simulation
class UncertaintySimulation extends Simulation {
  constructor() {
    super('canvas-uncertainty');
    this.dx = 50;
  }
  
  bindControls() {
    const slider = document.getElementById('ctrl-dx');
    const value = document.getElementById('val-dx');
    if (slider) {
      slider.addEventListener('input', (e) => {
        this.dx = parseFloat(e.target.value);
        if (value) value.textContent = this.dx;
      });
    }
  }
  
  draw() {
    const { ctx, width, height, dx, time } = this;
    
    // Position space (left)
    const leftCx = width * 0.25;
    const rightCx = width * 0.75;
    const cy = height / 2;
    
    // Position gaussian
    ctx.beginPath();
    const posWidth = dx * 1.5;
    for (let x = 0; x < width / 2; x++) {
      const xi = (x - leftCx) / posWidth;
      const y = cy - Math.exp(-xi * xi) * 100;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // Momentum gaussian (inverse width)
    const momWidth = 5000 / dx;
    ctx.beginPath();
    for (let x = width / 2; x < width; x++) {
      const xi = (x - rightCx) / momWidth;
      const y = cy - Math.exp(-xi * xi) * 100;
      x === width / 2 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#8b5cf6';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // Labels
    ctx.fillStyle = '#f8fafc';
    ctx.font = '14px Inter';
    ctx.textAlign = 'center';
    ctx.fillText('Position (x)', leftCx, 30);
    ctx.fillText('Momentum (p)', rightCx, 30);
    
    ctx.font = '12px JetBrains Mono';
    ctx.fillStyle = '#06b6d4';
    ctx.fillText(`Δx = ${(dx / 50).toFixed(2)}`, leftCx, height - 30);
    ctx.fillStyle = '#8b5cf6';
    ctx.fillText(`Δp = ${(50 / dx).toFixed(2)}`, rightCx, height - 30);
    
    ctx.textAlign = 'left';
    
    // Divider
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(width / 2, 0);
    ctx.lineTo(width / 2, height);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

// Double Slit Simulation
class DoubleSlitSimulation extends Simulation {
  constructor() {
    super('canvas-doubleslit');
    this.slitSep = 40;
    this.wavelength = 20;
    this.particles = [];
    this.histogram = new Array(100).fill(0);  // Intensity histogram
    this.maxHist = 1;
  }
  
  bindControls() {
    this.bindSlider('ctrl-slitsep', 'val-slitsep', v => { this.slitSep = v; this.resetHistogram(); });
    this.bindSlider('ctrl-wavelength', 'val-wavelength', v => { this.wavelength = v; this.resetHistogram(); });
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
    this.resetHistogram();
  }
  
  resetHistogram() {
    this.particles = [];
    this.histogram = new Array(100).fill(0);
    this.maxHist = 1;
  }
  
  update(dt) {
    if (!this.width) return;
    
    const { slitSep, wavelength, height } = this;
    const screenX = this.width * 0.7;
    const barrierX = this.width * 0.3;
    const cy = height / 2;
    
    // Add multiple particles per frame for faster buildup
    for (let i = 0; i < 3; i++) {
      // Generate y position using interference pattern distribution
      // Use rejection sampling based on double-slit intensity pattern
      const maxAttempts = 10;
      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        const y = cy + (Math.random() - 0.5) * height * 0.85;
        
        // Calculate interference intensity at this y position
        const dy = y - cy;
        const L = screenX - barrierX;  // Distance to screen
        const theta = Math.atan2(dy, L);
        
        // Path difference for two slits
        const pathDiff = slitSep * Math.sin(theta);
        
        // Interference: I = cos²(π * pathDiff / wavelength)
        const phase = (pathDiff / wavelength) * Math.PI;
        const intensity = Math.cos(phase) ** 2;
        
        // Also include single-slit diffraction envelope
        const slitWidth = 8;
        const beta = (Math.PI * slitWidth * Math.sin(theta)) / wavelength;
        const diffraction = beta !== 0 ? (Math.sin(beta) / beta) ** 2 : 1;
        
        const totalIntensity = intensity * diffraction;
        
        if (Math.random() < totalIntensity) {
          // Add particle with travel animation
          this.particles.push({ 
            x: 60, 
            y: cy, 
            targetX: screenX, 
            targetY: y, 
            progress: 0,
            age: 0 
          });
          
          // Update histogram
          const histIdx = Math.floor(((y - (cy - height * 0.425)) / (height * 0.85)) * 100);
          if (histIdx >= 0 && histIdx < 100) {
            this.histogram[histIdx]++;
            this.maxHist = Math.max(this.maxHist, this.histogram[histIdx]);
          }
          break;
        }
      }
    }
    
    // Update particles
    this.particles.forEach(p => {
      p.age += dt;
      p.progress = Math.min(1, p.progress + dt * 3);
    });
    
    // Remove old particles (keep more for better pattern visibility)
    this.particles = this.particles.filter(p => p.age < 30);
  }
  
  draw() {
    const { ctx, width, height, slitSep, particles, histogram, maxHist, wavelength, time } = this;
    const cy = height / 2;
    const barrierX = width * 0.3;
    const screenX = width * 0.7;
    
    // Source with glow
    const sourceGradient = ctx.createRadialGradient(50, cy, 0, 50, cy, 20);
    sourceGradient.addColorStop(0, '#06b6d4');
    sourceGradient.addColorStop(1, 'rgba(6, 182, 212, 0)');
    ctx.beginPath();
    ctx.arc(50, cy, 20, 0, Math.PI * 2);
    ctx.fillStyle = sourceGradient;
    ctx.fill();
    
    ctx.beginPath();
    ctx.arc(50, cy, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#06b6d4';
    ctx.fill();
    
    // Animated wavefronts from source
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.2)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      const r = ((time * 60 + i * 30) % 150) + 30;
      if (r < barrierX - 50) {
        ctx.beginPath();
        ctx.arc(50, cy, r, -Math.PI / 4, Math.PI / 4);
        ctx.stroke();
      }
    }
    
    // Barrier with slits
    const slitHeight = 15;
    ctx.fillStyle = '#334155';
    ctx.fillRect(barrierX - 4, 0, 8, cy - slitSep/2 - slitHeight/2);
    ctx.fillRect(barrierX - 4, cy - slitSep/2 + slitHeight/2, 8, slitSep - slitHeight);
    ctx.fillRect(barrierX - 4, cy + slitSep/2 + slitHeight/2, 8, height - (cy + slitSep/2 + slitHeight/2));
    
    // Highlight slits
    ctx.fillStyle = 'rgba(6, 182, 212, 0.3)';
    ctx.fillRect(barrierX - 2, cy - slitSep/2 - slitHeight/2, 4, slitHeight);
    ctx.fillRect(barrierX - 2, cy + slitSep/2 - slitHeight/2, 4, slitHeight);
    
    // Screen
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(screenX - 3, 0, 6, height);
    
    // Particles (with motion trails)
    particles.forEach(p => {
      const currentX = p.x + (p.targetX - p.x) * p.progress;
      const currentY = p.y + (p.targetY - p.y) * p.progress;
      const alpha = Math.max(0.1, 1 - p.age / 30);
      
      if (p.progress < 1) {
        // Flying particle
        ctx.beginPath();
        ctx.arc(currentX, currentY, 3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(6, 182, 212, ${alpha})`;
        ctx.fill();
      } else {
        // Landed on screen
        ctx.beginPath();
        ctx.arc(p.targetX, p.targetY, 2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(6, 182, 212, ${alpha * 0.8})`;
        ctx.fill();
      }
    });
    
    // Intensity histogram on the right
    const histX = screenX + 15;
    const histW = width - histX - 10;
    const histH = height * 0.85;
    const histTop = (height - histH) / 2;
    
    // Draw histogram bars
    ctx.fillStyle = 'rgba(6, 182, 212, 0.4)';
    for (let i = 0; i < histogram.length; i++) {
      const barH = histH / histogram.length;
      const barW = (histogram[i] / Math.max(maxHist, 1)) * histW * 0.8;
      const y = histTop + i * barH;
      ctx.fillRect(histX, y, barW, barH - 1);
    }
    
    // Theoretical intensity curve overlay
    ctx.beginPath();
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 1;
    for (let i = 0; i < histogram.length; i++) {
      const y = histTop + (i + 0.5) * (histH / histogram.length);
      const dy = y - cy;
      const L = screenX - barrierX;
      const theta = Math.atan2(dy, L);
      const phase = (slitSep * Math.sin(theta) / wavelength) * Math.PI;
      const intensity = Math.cos(phase) ** 2;
      const x = histX + intensity * histW * 0.8;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    
    // Labels
    ctx.fillStyle = '#64748b';
    ctx.font = '10px Inter';
    ctx.fillText('Photon source', 25, cy + 25);
    ctx.fillText('Double slit', barrierX - 25, 15);
    ctx.fillText('Detector', screenX - 20, 15);
    ctx.fillStyle = '#22c55e';
    ctx.fillText('Theory', histX + histW - 30, 15);
    
    // Particle count
    ctx.fillStyle = '#64748b';
    ctx.font = '10px JetBrains Mono';
    const totalParticles = histogram.reduce((a, b) => a + b, 0);
    ctx.fillText(`n = ${totalParticles}`, 10, height - 10);
  }
}

// Tunneling Simulation
class TunnelingSimulation extends Simulation {
  constructor() {
    super('canvas-tunneling');
    this.barrierHeight = 70;  // As percentage (70% = barrier at 70% of max display)
    this.barrierWidth = 40;   // In nm (display units)
    this.particles = [];      // Array of particles for animation
    this.spawnTimer = 0;
  }
  
  bindControls() {
    this.bindSlider('ctrl-barrier', 'val-barrier', v => this.barrierHeight = v);
    this.bindSlider('ctrl-bwidth', 'val-bwidth', v => this.barrierWidth = v);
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
    this.particles = [];
    this.spawnTimer = 0;
  }
  
  // Calculate transmission coefficient using WKB approximation
  // T ≈ exp(-2 * kappa * d) where kappa = sqrt(2m(V-E))/ℏ
  calculateTransmission() {
    const { barrierHeight, barrierWidth } = this;
    
    // Particle energy is fixed at 50% of max barrier height
    const E = 50;  // Particle energy (fixed)
    const V = barrierHeight;  // Barrier height as percentage
    
    if (V <= E) {
      // Classical regime: particle has enough energy to pass over barrier
      // High transmission, slight reflection at boundary
      return Math.min(0.99, 0.95 - (V / E) * 0.3);
    }
    
    // Quantum tunneling regime: V > E
    // The transmission probability decreases exponentially with:
    // 1. The height of the barrier above particle energy (V - E)
    // 2. The width of the barrier
    
    // Calculate normalized decay constant
    const heightFactor = (V - E) / 50;  // 0 to 1 range for V from E to 100
    const widthFactor = barrierWidth / 50;  // Normalized width (50nm = 1)
    
    // WKB-like formula: T = exp(-2 * alpha * d * sqrt(V-E))
    // Adjusted for visual clarity
    const alpha = 2.5;  // Decay constant
    const decayExponent = alpha * widthFactor * Math.sqrt(heightFactor);
    
    const T = Math.exp(-decayExponent);
    
    // Ensure T is between reasonable bounds
    return Math.max(0.001, Math.min(0.95, T));
  }
  
  update(dt) {
    const { width, barrierWidth } = this;
    const barrierX = width / 2;
    const T = this.calculateTransmission();
    
    // Spawn new particles periodically
    this.spawnTimer += dt;
    if (this.spawnTimer > 0.3 && this.particles.length < 30) {
      this.spawnTimer = 0;
      const willTunnel = Math.random() < T;
      this.particles.push({
        x: 50,
        vx: 100,
        phase: Math.random() * Math.PI * 2,
        willTunnel,
        state: 'incoming',  // 'incoming', 'tunneling', 'transmitted', 'reflected'
        alpha: 1
      });
    }
    
    // Update particles
    const barrierLeft = barrierX - barrierWidth;
    const barrierRight = barrierX + barrierWidth;
    
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      
      if (p.state === 'incoming') {
        p.x += p.vx * dt;
        if (p.x >= barrierLeft) {
          if (p.willTunnel) {
            p.state = 'tunneling';
          } else {
            p.state = 'reflected';
            p.vx = -p.vx * 0.8;
          }
        }
      } else if (p.state === 'tunneling') {
        p.x += p.vx * 0.5 * dt;  // Slower inside barrier
        p.alpha = Math.max(0.3, 1 - (p.x - barrierLeft) / (barrierWidth * 2) * 0.7);
        if (p.x >= barrierRight) {
          p.state = 'transmitted';
          p.alpha = 0.8;
        }
      } else if (p.state === 'transmitted') {
        p.x += p.vx * dt;
        p.alpha = Math.min(1, p.alpha + dt);
      } else if (p.state === 'reflected') {
        p.x += p.vx * dt;
      }
      
      // Remove particles that exit the canvas
      if (p.x < 0 || p.x > width) {
        this.particles.splice(i, 1);
      }
    }
  }
  
  draw() {
    const { ctx, width, height, barrierHeight, barrierWidth, time, particles } = this;
    const cy = height * 0.55;
    const barrierX = width / 2;
    
    // Calculate transmission
    const T = this.calculateTransmission();
    const R = 1 - T;
    
    // Fixed particle energy at 50% of max
    const particleEnergy = 50;
    
    // Scale for display
    const maxBarrierDisplayHeight = height * 0.4;
    const barrierDisplayHeight = (barrierHeight / 100) * maxBarrierDisplayHeight;
    const energyDisplayHeight = (particleEnergy / 100) * maxBarrierDisplayHeight;
    
    // Barrier boundaries
    const barrierLeft = barrierX - barrierWidth;
    const barrierRight = barrierX + barrierWidth;
    
    // Draw energy reference (particle's kinetic energy level)
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.5)';
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(30, cy - energyDisplayHeight);
    ctx.lineTo(width - 30, cy - energyDisplayHeight);
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Label for particle energy
    ctx.fillStyle = '#06b6d4';
    ctx.font = '11px Inter';
    ctx.fillText('E (particle energy)', 35, cy - energyDisplayHeight - 8);
    
    // Ground/zero energy level
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(width, cy);
    ctx.stroke();
    
    // Barrier gradient fill
    const barrierGradient = ctx.createLinearGradient(barrierLeft, cy - barrierDisplayHeight, barrierLeft, cy);
    barrierGradient.addColorStop(0, 'rgba(239, 68, 68, 0.6)');
    barrierGradient.addColorStop(1, 'rgba(239, 68, 68, 0.1)');
    
    ctx.fillStyle = barrierGradient;
    ctx.beginPath();
    ctx.moveTo(barrierLeft, cy);
    ctx.lineTo(barrierLeft, cy - barrierDisplayHeight);
    ctx.lineTo(barrierRight, cy - barrierDisplayHeight);
    ctx.lineTo(barrierRight, cy);
    ctx.closePath();
    ctx.fill();
    
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(barrierLeft, cy);
    ctx.lineTo(barrierLeft, cy - barrierDisplayHeight);
    ctx.lineTo(barrierRight, cy - barrierDisplayHeight);
    ctx.lineTo(barrierRight, cy);
    ctx.stroke();
    
    // Label barrier
    ctx.fillStyle = '#ef4444';
    ctx.font = '11px Inter';
    ctx.fillText('V (barrier)', barrierX - 25, cy - barrierDisplayHeight - 8);
    
    // Wave function visualization
    const amplitude = 30;
    const k = 0.08;
    const omega = time * 3;
    
    // Incoming wave
    ctx.beginPath();
    for (let x = 30; x < barrierLeft; x++) {
      const phase = k * x - omega;
      const y = cy - energyDisplayHeight + amplitude * Math.sin(phase);
      x === 30 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    
    // Evanescent wave inside barrier (only when barrier > particle energy)
    if (barrierHeight > particleEnergy) {
      const kappa = Math.sqrt((barrierHeight - particleEnergy) / 100) * 0.03;
      
      ctx.beginPath();
      for (let x = barrierLeft; x <= barrierRight; x++) {
        const dist = x - barrierLeft;
        const decay = Math.exp(-kappa * dist);
        const phase = k * barrierLeft - omega;
        const y = cy - energyDisplayHeight + amplitude * decay * Math.sin(phase + dist * 0.01);
        x === barrierLeft ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.8)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    
    // Transmitted wave
    const transmittedAmp = amplitude * Math.sqrt(T);
    ctx.beginPath();
    for (let x = barrierRight; x < width - 30; x++) {
      const phase = k * x - omega;
      const y = cy - energyDisplayHeight + transmittedAmp * Math.sin(phase);
      x === barrierRight ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    
    // Draw particles
    for (const p of particles) {
      const particleY = cy - energyDisplayHeight + Math.sin(p.phase + p.x * 0.05) * 10;
      
      ctx.save();
      ctx.globalAlpha = p.alpha;
      
      // Particle glow
      const glowGradient = ctx.createRadialGradient(p.x, particleY, 0, p.x, particleY, 15);
      if (p.state === 'incoming') {
        glowGradient.addColorStop(0, 'rgba(6, 182, 212, 0.8)');
        glowGradient.addColorStop(1, 'rgba(6, 182, 212, 0)');
      } else if (p.state === 'tunneling') {
        glowGradient.addColorStop(0, 'rgba(139, 92, 246, 0.8)');
        glowGradient.addColorStop(1, 'rgba(139, 92, 246, 0)');
      } else if (p.state === 'transmitted') {
        glowGradient.addColorStop(0, 'rgba(34, 197, 94, 0.8)');
        glowGradient.addColorStop(1, 'rgba(34, 197, 94, 0)');
      } else {
        glowGradient.addColorStop(0, 'rgba(239, 68, 68, 0.8)');
        glowGradient.addColorStop(1, 'rgba(239, 68, 68, 0)');
      }
      
      ctx.fillStyle = glowGradient;
      ctx.beginPath();
      ctx.arc(p.x, particleY, 15, 0, Math.PI * 2);
      ctx.fill();
      
      // Particle core
      ctx.fillStyle = p.state === 'incoming' ? '#06b6d4' :
                      p.state === 'tunneling' ? '#8b5cf6' :
                      p.state === 'transmitted' ? '#22c55e' : '#ef4444';
      ctx.beginPath();
      ctx.arc(p.x, particleY, 5, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.restore();
    }
    
    // Info panel
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(10, 10, 180, 100);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    ctx.strokeRect(10, 10, 180, 100);
    
    ctx.font = '12px JetBrains Mono';
    ctx.fillStyle = '#22c55e';
    ctx.fillText(`Transmission: ${(T * 100).toFixed(1)}%`, 20, 32);
    ctx.fillStyle = '#ef4444';
    ctx.fillText(`Reflection: ${(R * 100).toFixed(1)}%`, 20, 52);
    
    ctx.fillStyle = '#64748b';
    ctx.font = '10px Inter';
    ctx.fillText(`Barrier: ${barrierHeight}% (${barrierHeight > particleEnergy ? 'above E' : 'below E'})`, 20, 72);
    ctx.fillText(`Width: ${barrierWidth} nm`, 20, 88);
    ctx.fillText(`T + R = 100%`, 20, 104);
    
    // Legend
    ctx.font = '10px Inter';
    const legendY = cy + 25;
    ctx.fillStyle = '#06b6d4';
    ctx.fillText('● Incoming', 30, legendY);
    ctx.fillStyle = '#8b5cf6';
    ctx.fillText('● Tunneling', width/2 - 40, legendY);
    ctx.fillStyle = '#22c55e';
    ctx.fillText('● Transmitted', width - 100, legendY);
    ctx.fillStyle = '#ef4444';
    ctx.fillText('● Reflected', 30, legendY + 15);
    
    // Physics note at bottom
    ctx.fillStyle = '#64748b';
    ctx.font = '9px JetBrains Mono';
    const note = barrierHeight <= particleEnergy ? 
      'Classical regime: E ≥ V' : 
      'Quantum tunneling: E < V';
    ctx.fillText(note, width / 2 - 50, height - 10);
  }
}

// Superposition Simulation
class SuperpositionQSimulation extends Simulation {
  constructor() {
    super('canvas-superposition');
    this.alpha = 0.5;
    this.measured = null;
  }
  
  bindControls() {
    const slider = document.getElementById('ctrl-alpha');
    const value = document.getElementById('val-alpha');
    if (slider) {
      slider.addEventListener('input', (e) => {
        this.alpha = parseFloat(e.target.value) / 100;
        if (value) value.textContent = e.target.value;
        this.measured = null;
      });
    }
    
    document.getElementById('btn-measure')?.addEventListener('click', () => {
      this.measured = Math.random() < this.alpha * this.alpha ? 0 : 1;
    });
  }
  
  onReset() {
    this.measured = null;
  }
  
  draw() {
    const { ctx, width, height, alpha, measured, time } = this;
    const cy = height / 2;
    
    if (measured === null) {
      // Superposition state - Bloch sphere representation
      const cx = width / 2;
      const radius = 100;
      
      // Sphere outline
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 1;
      ctx.stroke();
      
      // Equator
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius, radius * 0.3, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.stroke();
      
      // State vector
      const theta = Math.acos(Math.sqrt(this.alpha));
      const phi = time * 2;
      
      const sx = cx + radius * Math.sin(2 * theta) * Math.cos(phi) * 0.8;
      const sy = cy - radius * Math.cos(2 * theta);
      
      DrawUtils.arrow(ctx, cx, cy, sx, sy, '#06b6d4', 8);
      
      // |0⟩ and |1⟩ labels
      ctx.fillStyle = '#22c55e';
      ctx.font = '14px JetBrains Mono';
      ctx.textAlign = 'center';
      ctx.fillText('|0⟩', cx, cy - radius - 15);
      ctx.fillStyle = '#ef4444';
      ctx.fillText('|1⟩', cx, cy + radius + 25);
      
      // Probabilities
      ctx.font = '12px Inter';
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(`P(|0⟩) = ${(alpha * alpha * 100).toFixed(0)}%`, cx, height - 40);
      ctx.fillText(`P(|1⟩) = ${((1 - alpha * alpha) * 100).toFixed(0)}%`, cx, height - 20);
      
      ctx.textAlign = 'left';
    } else {
      // Collapsed state
      const cx = width / 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 60, 0, Math.PI * 2);
      ctx.fillStyle = measured === 0 ? '#22c55e' : '#ef4444';
      ctx.fill();
      
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 32px JetBrains Mono';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(measured === 0 ? '|0⟩' : '|1⟩', cx, cy);
      
      ctx.font = '14px Inter';
      ctx.fillStyle = '#f8fafc';
      ctx.fillText('Measured!', cx, cy + 100);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    }
  }
}

// Quantization Simulation
class QuantizationSimulation extends Simulation {
  constructor() {
    super('canvas-quantization');
  }
  
  draw() {
    const { ctx, width, height, time } = this;
    
    const levels = 5;
    const boxX = 80;
    const boxW = width - 160;
    const boxY = height - 80;
    const boxH = height - 120;
    
    // Energy well
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(boxX, 40);
    ctx.lineTo(boxX, boxY);
    ctx.lineTo(boxX + boxW, boxY);
    ctx.lineTo(boxX + boxW, 40);
    ctx.stroke();
    
    // Energy levels
    for (let n = 1; n <= levels; n++) {
      const E = n * n;
      const y = boxY - (E / (levels * levels)) * boxH * 0.9;
      
      // Level line
      ctx.strokeStyle = `hsla(${180 + n * 30}, 70%, 50%, 0.5)`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(boxX + 20, y);
      ctx.lineTo(boxX + boxW - 20, y);
      ctx.stroke();
      
      // Wave function at this level
      ctx.beginPath();
      const amp = 15;
      for (let x = boxX + 20; x < boxX + boxW - 20; x++) {
        const xi = (x - boxX - 20) / (boxW - 40);
        const psi = Math.sin(n * Math.PI * xi) * amp * Math.cos(n * time);
        x === boxX + 20 ? ctx.moveTo(x, y + psi) : ctx.lineTo(x, y + psi);
      }
      ctx.strokeStyle = `hsla(${180 + n * 30}, 70%, 50%, 0.8)`;
      ctx.lineWidth = 2;
      ctx.stroke();
      
      // Label
      ctx.fillStyle = '#f8fafc';
      ctx.font = '11px JetBrains Mono';
      ctx.fillText(`n=${n}`, boxX + boxW + 10, y + 4);
      ctx.fillText(`E=${n * n}`, boxX - 40, y + 4);
    }
    
    // Labels
    ctx.fillStyle = '#64748b';
    ctx.font = '12px Inter';
    ctx.fillText('Infinite Square Well', width / 2 - 60, boxY + 30);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.quantumPresentation = new QuantumPresentationController();
});

