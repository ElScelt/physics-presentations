/**
 * Wave Mechanics - Interactive Simulations
 * Properly handles canvas visibility and initialization
 */

// ============================================
// PRESENTATION CONTROLLER
// ============================================

class WavePresentationController {
  constructor() {
    this.slides = document.querySelectorAll('.slide');
    this.currentSlide = 0;
    this.totalSlides = this.slides.length;
    this.simulations = new Map();
    
    this.init();
  }
  
  init() {
    this.createProgressDots();
    this.bindEvents();
    this.updateUI();
    
    // Initialize simulations after a brief delay to ensure DOM is ready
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
    // Keyboard navigation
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
    
    // Button navigation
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
    
    // Update slide classes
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
    // Update progress text
    const currentEl = document.getElementById('current-slide');
    const totalEl = document.getElementById('total-slides');
    if (currentEl) currentEl.textContent = this.currentSlide + 1;
    if (totalEl) totalEl.textContent = this.totalSlides;
    
    // Update progress dots
    const dots = document.querySelectorAll('.progress-dot');
    dots.forEach((dot, i) => {
      dot.classList.remove('active', 'completed');
      if (i === this.currentSlide) dot.classList.add('active');
      else if (i < this.currentSlide) dot.classList.add('completed');
    });
    
    // Update nav buttons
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
    // Register all simulations
    const sims = {
      2: new BasicWaveSimulation(),
      3: new SuperpositionSimulation(),
      4: new InterferenceSimulation(),
      5: new StandingWaveSimulation(),
      6: new TwoSourceSimulation(),
      7: new DopplerSimulation()
    };
    
    Object.entries(sims).forEach(([id, sim]) => {
      window.simulationManager.register(parseInt(id), sim);
    });
  }
}

// ============================================
// BASIC WAVE SIMULATION
// ============================================

class BasicWaveSimulation extends Simulation {
  constructor() {
    super('canvas-basic-wave');
    this.amplitude = 40;
    this.frequency = 3;
    this.wavelength = 100;
  }
  
  bindControls() {
    this.bindSlider('ctrl-amplitude', 'val-amplitude', v => this.amplitude = v);
    this.bindSlider('ctrl-frequency', 'val-frequency', v => this.frequency = v);
    this.bindSlider('ctrl-wavelength', 'val-wavelength', v => this.wavelength = v);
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
    const { ctx, width, height, time, amplitude, frequency, wavelength } = this;
    const centerY = height / 2;
    const k = (2 * Math.PI) / wavelength;
    const omega = frequency * 0.5;
    
    // Grid
    DrawUtils.grid(ctx, width, height, 40, 'rgba(255,255,255,0.03)');
    
    // Center line
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Amplitude guides
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.2)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(0, centerY - amplitude);
    ctx.lineTo(width, centerY - amplitude);
    ctx.moveTo(0, centerY + amplitude);
    ctx.lineTo(width, centerY + amplitude);
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Wave
    ctx.beginPath();
    for (let x = 0; x <= width; x++) {
      const y = centerY + amplitude * Math.sin(k * x - omega * time);
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.stroke();
    
    // Labels
    ctx.fillStyle = 'rgba(59, 130, 246, 0.8)';
    ctx.font = '12px Inter';
    ctx.fillText('A', 15, centerY - amplitude - 8);
    ctx.fillText('-A', 15, centerY + amplitude + 16);
    
    // Wavelength indicator
    const wStart = 60;
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wStart, centerY + amplitude + 35);
    ctx.lineTo(wStart + wavelength, centerY + amplitude + 35);
    ctx.stroke();
    
    // End caps
    ctx.beginPath();
    ctx.moveTo(wStart, centerY + amplitude + 30);
    ctx.lineTo(wStart, centerY + amplitude + 40);
    ctx.moveTo(wStart + wavelength, centerY + amplitude + 30);
    ctx.lineTo(wStart + wavelength, centerY + amplitude + 40);
    ctx.stroke();
    
    ctx.fillStyle = '#06b6d4';
    ctx.font = '14px serif';
    ctx.textAlign = 'center';
    ctx.fillText('λ', wStart + wavelength / 2, centerY + amplitude + 55);
    ctx.textAlign = 'left';
  }
}

// ============================================
// SUPERPOSITION SIMULATION
// ============================================

class SuperpositionSimulation extends Simulation {
  constructor() {
    super('canvas-superposition');
    this.amp1 = 30;
    this.freq1 = 3;
    this.amp2 = 30;
    this.freq2 = 5;
  }
  
  bindControls() {
    this.bindSlider('ctrl-amp1', 'val-amp1', v => this.amp1 = v);
    this.bindSlider('ctrl-freq1', 'val-freq1', v => this.freq1 = v);
    this.bindSlider('ctrl-amp2', 'val-amp2', v => this.amp2 = v);
    this.bindSlider('ctrl-freq2', 'val-freq2', v => this.freq2 = v);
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
    const { ctx, width, height, time, amp1, freq1, amp2, freq2 } = this;
    const centerY = height / 2;
    
    DrawUtils.grid(ctx, width, height, 40, 'rgba(255,255,255,0.02)');
    
    const k1 = 0.025;
    const k2 = 0.04;
    const omega1 = freq1 * 0.3;
    const omega2 = freq2 * 0.3;
    
    // Wave 1
    ctx.beginPath();
    for (let x = 0; x <= width; x++) {
      const y = centerY + amp1 * Math.sin(k1 * x - omega1 * time);
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.7)';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Wave 2
    ctx.beginPath();
    for (let x = 0; x <= width; x++) {
      const y = centerY + amp2 * Math.sin(k2 * x - omega2 * time);
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.7)';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Superposition
    ctx.beginPath();
    for (let x = 0; x <= width; x++) {
      const y1 = amp1 * Math.sin(k1 * x - omega1 * time);
      const y2 = amp2 * Math.sin(k2 * x - omega2 * time);
      const y = centerY + y1 + y2;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
}

// ============================================
// INTERFERENCE SIMULATION
// ============================================

class InterferenceSimulation extends Simulation {
  constructor() {
    super('canvas-phase');
    this.phase = 0;
    this.miniCanvases = [];
  }
  
  bindControls() {
    const phaseSlider = document.getElementById('ctrl-phase');
    const phaseValue = document.getElementById('val-phase');
    
    if (phaseSlider) {
      phaseSlider.addEventListener('input', (e) => {
        this.phase = parseFloat(e.target.value);
        if (phaseValue) phaseValue.textContent = this.phase;
      });
    }
    
    // Initialize mini canvases
    this.initMiniCanvas('canvas-constructive', 0, '#22c55e');
    this.initMiniCanvas('canvas-destructive', Math.PI, '#ef4444');
  }
  
  initMiniCanvas(id, phaseDiff, color) {
    const canvas = document.getElementById(id);
    if (!canvas) return;
    
    const animate = () => {
      const ctx = canvas.getContext('2d');
      const rect = canvas.getBoundingClientRect();
      
      if (rect.width > 0 && rect.height > 0) {
        const dpr = window.devicePixelRatio || 1;
        if (canvas.width !== rect.width * dpr) {
          canvas.width = rect.width * dpr;
          canvas.height = rect.height * dpr;
          ctx.scale(dpr, dpr);
        }
        
        const w = rect.width;
        const h = rect.height;
        const centerY = h / 2;
        const amp = 15;
        const t = performance.now() * 0.002;
        
        ctx.fillStyle = '#14151c';
        ctx.fillRect(0, 0, w, h);
        
        // Two waves (faint)
        ctx.strokeStyle = 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 1;
        
        ctx.beginPath();
        for (let x = 0; x <= w; x++) {
          const y = centerY + amp * Math.sin(0.04 * x - t);
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
        
        ctx.beginPath();
        for (let x = 0; x <= w; x++) {
          const y = centerY + amp * Math.sin(0.04 * x - t + phaseDiff);
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
        
        // Superposition
        ctx.beginPath();
        for (let x = 0; x <= w; x++) {
          const y1 = amp * Math.sin(0.04 * x - t);
          const y2 = amp * Math.sin(0.04 * x - t + phaseDiff);
          const y = centerY + y1 + y2;
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      
      requestAnimationFrame(animate);
    };
    
    animate();
  }
  
  draw() {
    const { ctx, width, height, time, phase } = this;
    const centerY = height / 2;
    const amp = 30;
    const phaseRad = (phase * Math.PI) / 180;
    
    // Center line
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Wave 1
    ctx.beginPath();
    for (let x = 0; x <= width; x++) {
      const y = centerY + amp * Math.sin(0.025 * x - time * 2);
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Wave 2 with phase
    ctx.beginPath();
    for (let x = 0; x <= width; x++) {
      const y = centerY + amp * Math.sin(0.025 * x - time * 2 + phaseRad);
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Superposition
    ctx.beginPath();
    for (let x = 0; x <= width; x++) {
      const y1 = amp * Math.sin(0.025 * x - time * 2);
      const y2 = amp * Math.sin(0.025 * x - time * 2 + phaseRad);
      const y = centerY + y1 + y2;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    
    // Color based on interference type
    const resultAmp = Math.abs(2 * Math.cos(phaseRad / 2));
    const isConstructive = phase < 60 || phase > 300;
    const isDestructive = phase > 150 && phase < 210;
    
    ctx.strokeStyle = isConstructive ? '#22c55e' : isDestructive ? '#ef4444' : '#f59e0b';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    
    // Result amplitude label
    ctx.fillStyle = '#f8fafc';
    ctx.font = '13px JetBrains Mono';
    ctx.fillText(`Result amplitude: ${resultAmp.toFixed(2)}A`, 20, 25);
  }
}

// ============================================
// STANDING WAVE SIMULATION
// ============================================

class StandingWaveSimulation extends Simulation {
  constructor() {
    super('canvas-standing');
    this.mode = 1;
  }
  
  bindControls() {
    const buttons = document.querySelectorAll('.mode-btn');
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.mode = parseInt(btn.dataset.mode);
      });
    });
  }
  
  draw() {
    const { ctx, width, height, time, mode } = this;
    const centerY = height / 2;
    const amp = 70;
    const padding = 50;
    const effectiveWidth = width - padding * 2;
    
    // Fixed ends
    ctx.fillStyle = '#3b82f6';
    ctx.beginPath();
    ctx.arc(padding, centerY, 8, 0, Math.PI * 2);
    ctx.arc(width - padding, centerY, 8, 0, Math.PI * 2);
    ctx.fill();
    
    // Envelope (dashed)
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.3)';
    ctx.lineWidth = 1;
    
    ctx.beginPath();
    for (let x = padding; x <= width - padding; x++) {
      const norm = (x - padding) / effectiveWidth;
      const env = amp * Math.abs(Math.sin(mode * Math.PI * norm));
      const y = centerY - env;
      x === padding ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    
    ctx.beginPath();
    for (let x = padding; x <= width - padding; x++) {
      const norm = (x - padding) / effectiveWidth;
      const env = amp * Math.abs(Math.sin(mode * Math.PI * norm));
      const y = centerY + env;
      x === padding ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Standing wave
    ctx.beginPath();
    const omega = 3;
    for (let x = padding; x <= width - padding; x++) {
      const norm = (x - padding) / effectiveWidth;
      const spatial = Math.sin(mode * Math.PI * norm);
      const temporal = Math.cos(omega * time);
      const y = centerY + amp * spatial * temporal;
      x === padding ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    
    const gradient = ctx.createLinearGradient(padding, 0, width - padding, 0);
    gradient.addColorStop(0, '#3b82f6');
    gradient.addColorStop(0.5, '#8b5cf6');
    gradient.addColorStop(1, '#06b6d4');
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.stroke();
    
    // Nodes (white dots)
    ctx.fillStyle = '#f8fafc';
    for (let i = 0; i <= mode; i++) {
      const x = padding + (i / mode) * effectiveWidth;
      ctx.beginPath();
      ctx.arc(x, centerY, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Mode label
    ctx.fillStyle = '#f8fafc';
    ctx.font = '14px Inter';
    ctx.textAlign = 'right';
    ctx.fillText(`n = ${mode}`, width - 20, 30);
    ctx.fillText(`${mode} antinode${mode > 1 ? 's' : ''}`, width - 20, 50);
    ctx.textAlign = 'left';
  }
}

// ============================================
// TWO-SOURCE INTERFERENCE SIMULATION
// ============================================

class TwoSourceSimulation extends Simulation {
  constructor() {
    super('canvas-twosource');
    this.frequency = 8;
    this.separation = 100;
  }
  
  bindControls() {
    this.bindSlider('ctrl-srcfreq', 'val-srcfreq', v => this.frequency = v);
    this.bindSlider('ctrl-srcsep', 'val-srcsep', v => this.separation = v);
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
    const { ctx, width, height, time, frequency, separation } = this;
    
    const cx = width / 2;
    const cy = height / 2;
    const s1 = { x: cx - separation / 2, y: cy };
    const s2 = { x: cx + separation / 2, y: cy };
    
    const wavelength = 250 / frequency;
    const maxDist = Math.sqrt(width * width + height * height);
    const numWaves = Math.ceil(maxDist / wavelength) + 2;
    
    // Draw expanding circles from both sources
    for (let i = 0; i < numWaves; i++) {
      const radius = ((time * 60 + i * wavelength) % maxDist);
      const alpha = Math.max(0, 0.4 - radius / maxDist * 0.5);
      
      if (alpha > 0.01) {
        // Source 1
        ctx.beginPath();
        ctx.arc(s1.x, s1.y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(59, 130, 246, ${alpha})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        
        // Source 2
        ctx.beginPath();
        ctx.arc(s2.x, s2.y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(6, 182, 212, ${alpha})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
    
    // Draw interference intensity pattern
    const step = 10;
    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        const d1 = Math.sqrt((x - s1.x) ** 2 + (y - s1.y) ** 2);
        const d2 = Math.sqrt((x - s2.x) ** 2 + (y - s2.y) ** 2);
        
        const phase1 = (d1 / wavelength - time * 2) * Math.PI * 2;
        const phase2 = (d2 / wavelength - time * 2) * Math.PI * 2;
        
        const amp1 = Math.sin(phase1) / (1 + d1 * 0.003);
        const amp2 = Math.sin(phase2) / (1 + d2 * 0.003);
        const combined = amp1 + amp2;
        
        const intensity = Math.abs(combined);
        if (intensity > 0.2) {
          const alpha = Math.min(0.4, intensity * 0.2);
          ctx.fillStyle = combined > 0 
            ? `rgba(250, 204, 21, ${alpha})`
            : `rgba(147, 197, 253, ${alpha})`;
          ctx.fillRect(x - step/2, y - step/2, step, step);
        }
      }
    }
    
    // Draw sources
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(s1.x, s1.y, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(s2.x, s2.y, 10, 0, Math.PI * 2);
    ctx.fill();
    
    // Labels
    ctx.font = '13px JetBrains Mono';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText('S1', s1.x - 25, s1.y - 15);
    ctx.fillText('S2', s2.x + 15, s2.y - 15);
  }
}

// ============================================
// DOPPLER EFFECT SIMULATION
// ============================================

class DopplerSimulation extends Simulation {
  constructor() {
    super('canvas-doppler');
    this.sourceVelocity = 80;
    this.waveSpeed = 300;
    this.sourceX = 200;
    this.waves = [];
    this.lastWaveTime = 0;
  }
  
  bindControls() {
    this.bindSlider('ctrl-srcvel', 'val-srcvel', v => this.sourceVelocity = v);
    this.bindSlider('ctrl-wavespd', 'val-wavespd', v => this.waveSpeed = v);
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
    this.sourceX = this.width / 4;
    this.waves = [];
    this.lastWaveTime = 0;
  }
  
  onResize() {
    if (!this.sourceX || this.sourceX < 0 || this.sourceX > this.width) {
      this.sourceX = this.width / 4;
    }
  }
  
  update(dt) {
    // Move source
    this.sourceX += this.sourceVelocity * dt * 0.8;
    
    // Wrap around
    if (this.sourceX > this.width + 60) {
      this.sourceX = -60;
      this.waves = [];
    }
    if (this.sourceX < -60) {
      this.sourceX = this.width + 60;
      this.waves = [];
    }
    
    // Emit waves
    const emitInterval = 0.1;
    if (this.time - this.lastWaveTime > emitInterval) {
      this.waves.push({
        x: this.sourceX,
        y: this.height / 2,
        radius: 0,
        birthTime: this.time
      });
      this.lastWaveTime = this.time;
      
      if (this.waves.length > 30) {
        this.waves.shift();
      }
    }
    
    // Expand waves
    this.waves.forEach(wave => {
      wave.radius = (this.time - wave.birthTime) * this.waveSpeed * 0.5;
    });
  }
  
  draw() {
    const { ctx, width, height, sourceX, sourceVelocity, waveSpeed, waves } = this;
    const centerY = height / 2;
    
    // Draw waves
    waves.forEach(wave => {
      const alpha = Math.max(0, 0.6 - wave.radius / 400);
      if (alpha > 0.01) {
        ctx.beginPath();
        ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(6, 182, 212, ${alpha})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    });
    
    // Source color based on direction
    const sourceColor = sourceVelocity > 0 ? '#3b82f6' : sourceVelocity < 0 ? '#06b6d4' : '#f8fafc';
    
    // Source glow
    const gradient = ctx.createRadialGradient(sourceX, centerY, 0, sourceX, centerY, 40);
    gradient.addColorStop(0, sourceColor);
    gradient.addColorStop(0.4, sourceColor + '66');
    gradient.addColorStop(1, 'transparent');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(sourceX, centerY, 40, 0, Math.PI * 2);
    ctx.fill();
    
    // Source
    ctx.fillStyle = sourceColor;
    ctx.beginPath();
    ctx.arc(sourceX, centerY, 12, 0, Math.PI * 2);
    ctx.fill();
    
    // Velocity arrow
    if (Math.abs(sourceVelocity) > 10) {
      const arrowLen = sourceVelocity * 0.5;
      DrawUtils.arrow(ctx, sourceX, centerY, sourceX + arrowLen, centerY, sourceColor, 10);
    }
    
    // Observer positions
    const obsLeft = { x: 70, y: centerY };
    const obsRight = { x: width - 70, y: centerY };
    
    // Draw observers as circles
    ctx.fillStyle = '#8b5cf6';
    ctx.beginPath();
    ctx.arc(obsLeft.x, obsLeft.y, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(obsRight.x, obsRight.y, 18, 0, Math.PI * 2);
    ctx.fill();
    
    // Observer labels
    ctx.fillStyle = '#f8fafc';
    ctx.font = '11px Inter';
    ctx.textAlign = 'center';
    ctx.fillText('OBS', obsLeft.x, obsLeft.y + 4);
    ctx.fillText('OBS', obsRight.x, obsRight.y + 4);
    
    // Calculate perceived frequencies
    const f0 = 1;
    const fLeft = f0 * (waveSpeed / (waveSpeed + sourceVelocity));
    const fRight = f0 * (waveSpeed / (waveSpeed - sourceVelocity));
    
    // Frequency labels
    ctx.font = '12px JetBrains Mono';
    
    const leftColor = fLeft > f0 ? '#06b6d4' : fLeft < f0 ? '#3b82f6' : '#f8fafc';
    ctx.fillStyle = leftColor;
    ctx.fillText(`f = ${fLeft.toFixed(2)}f0`, obsLeft.x, obsLeft.y + 45);
    ctx.fillStyle = '#64748b';
    ctx.font = '10px Inter';
    ctx.fillText(fLeft > f0 ? '(higher pitch)' : fLeft < f0 ? '(lower pitch)' : '', obsLeft.x, obsLeft.y + 60);
    
    ctx.font = '12px JetBrains Mono';
    const rightColor = fRight > f0 ? '#06b6d4' : fRight < f0 ? '#3b82f6' : '#f8fafc';
    ctx.fillStyle = rightColor;
    ctx.fillText(`f = ${fRight.toFixed(2)}f0`, obsRight.x, obsRight.y + 45);
    ctx.fillStyle = '#64748b';
    ctx.font = '10px Inter';
    ctx.fillText(fRight > f0 ? '(higher pitch)' : fRight < f0 ? '(lower pitch)' : '', obsRight.x, obsRight.y + 60);
    
    // Direction indicator
    ctx.fillStyle = 'rgba(248, 250, 252, 0.6)';
    ctx.font = '12px Inter';
    if (sourceVelocity > 0) {
      ctx.fillText('Source moving right', width / 2, 25);
    } else if (sourceVelocity < 0) {
      ctx.fillText('Source moving left', width / 2, 25);
    } else {
      ctx.fillText('Source stationary', width / 2, 25);
    }
    
    ctx.textAlign = 'left';
  }
}

// ============================================
// INITIALIZE
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  window.wavePresentation = new WavePresentationController();
});
