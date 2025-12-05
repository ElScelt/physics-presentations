/**
 * Nuclear Physics - Interactive Simulations
 */

class NuclearController {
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
      if (e.key === 'r' || e.key === 'R') window.simulationManager?.resetCurrent();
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
      2: new AtomSimulation(),
      3: new DecaySimulation(),
      4: new RadiationSimulation(),
      5: new BindingEnergySimulation(),
      6: new FissionSimulation(),
      7: new FusionSimulation()
    };
    Object.entries(sims).forEach(([id, sim]) => window.simulationManager.register(parseInt(id), sim));
  }
}

class AtomSimulation extends Simulation {
  constructor() { super('canvas-atom'); this.protons = 6; this.neutrons = 6; this.nucleons = []; }
  
  bindControls() {
    const s1 = document.getElementById('ctrl-protons'), v1 = document.getElementById('val-protons');
    s1?.addEventListener('input', e => { this.protons = +e.target.value; if (v1) v1.textContent = e.target.value; this.generateNucleons(); });
    const s2 = document.getElementById('ctrl-neutrons'), v2 = document.getElementById('val-neutrons');
    s2?.addEventListener('input', e => { this.neutrons = +e.target.value; if (v2) v2.textContent = e.target.value; this.generateNucleons(); });
  }
  
  onResize() { this.generateNucleons(); }
  
  generateNucleons() {
    this.nucleons = [];
    const total = this.protons + this.neutrons;
    const cx = this.width / 2, cy = this.height / 2;
    
    for (let i = 0; i < this.protons; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = Math.random() * 30 * Math.sqrt(total / 10);
      this.nucleons.push({ x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle), type: 'proton', vx: 0, vy: 0 });
    }
    for (let i = 0; i < this.neutrons; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = Math.random() * 30 * Math.sqrt(total / 10);
      this.nucleons.push({ x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle), type: 'neutron', vx: 0, vy: 0 });
    }
  }
  
  update(dt) {
    const cx = this.width / 2, cy = this.height / 2;
    this.nucleons.forEach(n => {
      // Vibration
      n.x += (Math.random() - 0.5) * 2;
      n.y += (Math.random() - 0.5) * 2;
      // Pull to center
      n.x += (cx - n.x) * 0.02;
      n.y += (cy - n.y) * 0.02;
    });
  }
  
  draw() {
    const { ctx, width, height, protons, neutrons, nucleons } = this;
    const cx = width / 2, cy = height / 2;
    
    // Electron orbits
    [60, 100, 140].forEach((r, i) => {
      if (i < Math.ceil(protons / 8)) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.2)';
        ctx.stroke();
        
        // Electrons
        const electrons = Math.min(protons - i * 8, 8);
        for (let e = 0; e < electrons; e++) {
          const angle = (e / electrons) * Math.PI * 2 + this.time * (3 - i);
          ctx.beginPath();
          ctx.arc(cx + r * Math.cos(angle), cy + r * Math.sin(angle), 4, 0, Math.PI * 2);
          ctx.fillStyle = '#3b82f6';
          ctx.fill();
        }
      }
    });
    
    // Nucleons
    nucleons.forEach(n => {
      ctx.beginPath();
      ctx.arc(n.x, n.y, 8, 0, Math.PI * 2);
      ctx.fillStyle = n.type === 'proton' ? '#ef4444' : '#64748b';
      ctx.fill();
    });
    
    // Labels
    ctx.fillStyle = '#f8fafc';
    ctx.font = '12px JetBrains Mono';
    ctx.fillText(`Z = ${protons} (protons)`, 10, 25);
    ctx.fillText(`N = ${neutrons} (neutrons)`, 10, 45);
    ctx.fillText(`A = ${protons + neutrons} (mass number)`, 10, 65);
    
    // Element name (simplified)
    const elements = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca'];
    ctx.font = '24px Inter';
    ctx.fillText(elements[protons - 1] || '?', width - 50, 40);
  }
}

class DecaySimulation extends Simulation {
  constructor() { super('canvas-decay'); this.halflife = 5; this.atoms = []; this.decayStarted = false; this.elapsedTime = 0; }
  
  bindControls() {
    const s = document.getElementById('ctrl-halflife'), v = document.getElementById('val-halflife');
    s?.addEventListener('input', e => { this.halflife = +e.target.value; if (v) v.textContent = e.target.value; });
    document.getElementById('btn-decay')?.addEventListener('click', () => this.startDecay());
  }
  
  onResize() { this.resetAtoms(); }
  onReset() { this.resetAtoms(); }
  
  resetAtoms() {
    this.atoms = [];
    this.decayStarted = false;
    this.elapsedTime = 0;
    for (let i = 0; i < 100; i++) {
      this.atoms.push({
        x: 50 + (i % 10) * 30,
        y: 50 + Math.floor(i / 10) * 25,
        decayed: false
      });
    }
  }
  
  startDecay() {
    this.resetAtoms();
    this.decayStarted = true;
  }
  
  update(dt) {
    if (!this.decayStarted) return;
    
    this.elapsedTime += dt;
    const lambda = Math.log(2) / this.halflife;
    
    this.atoms.forEach(a => {
      if (!a.decayed && Math.random() < lambda * dt) {
        a.decayed = true;
      }
    });
  }
  
  draw() {
    const { ctx, width, height, atoms, halflife, elapsedTime, decayStarted } = this;
    
    // Atoms
    atoms.forEach(a => {
      ctx.beginPath();
      ctx.arc(a.x, a.y, 8, 0, Math.PI * 2);
      ctx.fillStyle = a.decayed ? '#64748b' : '#22c55e';
      ctx.fill();
    });
    
    // Count
    const remaining = atoms.filter(a => !a.decayed).length;
    const expected = decayStarted ? 100 * Math.exp(-Math.log(2) * elapsedTime / halflife) : 100;
    
    // Graph
    const gx = width - 200, gy = 50, gw = 180, gh = 150;
    ctx.strokeStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx, gy + gh);
    ctx.lineTo(gx + gw, gy + gh);
    ctx.stroke();
    
    // Theoretical curve
    ctx.beginPath();
    ctx.strokeStyle = '#3b82f6';
    for (let t = 0; t <= 30; t++) {
      const y = gy + gh - (100 * Math.exp(-Math.log(2) * t / halflife)) / 100 * gh;
      t === 0 ? ctx.moveTo(gx, y) : ctx.lineTo(gx + t * gw / 30, y);
    }
    ctx.stroke();
    
    // Current point
    if (decayStarted) {
      const px = gx + elapsedTime * gw / 30;
      const py = gy + gh - remaining / 100 * gh;
      ctx.beginPath();
      ctx.arc(Math.min(px, gx + gw), py, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#f59e0b';
      ctx.fill();
    }
    
    // Labels
    ctx.fillStyle = '#f8fafc';
    ctx.font = '12px JetBrains Mono';
    ctx.fillText(`Remaining: ${remaining}%`, 10, height - 30);
    ctx.fillText(`Time: ${elapsedTime.toFixed(1)}s`, 10, height - 10);
    ctx.fillText(`t½ = ${halflife}s`, gx, gy - 10);
  }
}

class RadiationSimulation extends Simulation {
  constructor() { super('canvas-radiation'); this.type = 'alpha'; this.particles = []; }
  
  bindControls() {
    document.querySelectorAll('[data-type]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-type]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.type = btn.dataset.type;
        this.particles = [];
      });
    });
  }
  
  update(dt) {
    // Emit particles
    if (Math.random() < 0.1) {
      const angle = (Math.random() - 0.5) * 0.5;
      const speed = this.type === 'gamma' ? 15 : this.type === 'beta' ? 10 : 5;
      this.particles.push({ x: 100, y: this.height / 2, vx: speed, vy: speed * angle, age: 0 });
    }
    
    // Update particles
    this.particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.age += dt;
    });
    
    // Remove old/absorbed
    const shieldX = this.width * 0.6;
    this.particles = this.particles.filter(p => {
      if (p.age > 5) return false;
      if (p.x > shieldX) {
        if (this.type === 'alpha') return false; // Stopped by paper
        if (this.type === 'beta' && p.x > shieldX + 30) return false; // Stopped by aluminum
      }
      return p.x < this.width;
    });
  }
  
  draw() {
    const { ctx, width, height, type, particles } = this;
    const cy = height / 2;
    const shieldX = width * 0.6;
    
    // Source
    ctx.beginPath();
    ctx.arc(80, cy, 25, 0, Math.PI * 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.font = '20px Inter';
    ctx.textAlign = 'center';
    ctx.fillText('☢', 80, cy + 7);
    ctx.textAlign = 'left';
    
    // Shields
    // Paper
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(shieldX, cy - 80, 5, 160);
    ctx.fillStyle = '#64748b';
    ctx.font = '10px Inter';
    ctx.fillText('Paper', shieldX - 10, cy + 100);
    
    // Aluminum
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(shieldX + 30, cy - 80, 10, 160);
    ctx.fillText('Al', shieldX + 30, cy + 100);
    
    // Lead
    ctx.fillStyle = '#475569';
    ctx.fillRect(shieldX + 70, cy - 80, 20, 160);
    ctx.fillText('Pb', shieldX + 70, cy + 100);
    
    // Particles
    particles.forEach(p => {
      ctx.beginPath();
      if (type === 'alpha') {
        ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#ef4444';
      } else if (type === 'beta') {
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#3b82f6';
      } else {
        ctx.moveTo(p.x - 8, p.y);
        ctx.lineTo(p.x + 8, p.y);
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 2;
        ctx.stroke();
        return;
      }
      ctx.fill();
    });
    
    // Legend
    ctx.fillStyle = '#f8fafc';
    ctx.font = '11px Inter';
    const info = {
      alpha: 'Alpha (α): He nucleus, stopped by paper',
      beta: 'Beta (β): electron, stopped by aluminum',
      gamma: 'Gamma (γ): photon, reduced by lead'
    };
    ctx.fillText(info[type], 10, 25);
  }
}

class BindingEnergySimulation extends Simulation {
  constructor() { super('canvas-binding'); }
  
  draw() {
    const { ctx, width, height, time } = this;
    
    // Binding energy curve data (approximate)
    const data = [
      { A: 2, BE: 1.1 }, { A: 4, BE: 7.1 }, { A: 12, BE: 7.7 }, { A: 16, BE: 8.0 },
      { A: 56, BE: 8.8 }, { A: 100, BE: 8.6 }, { A: 150, BE: 8.2 }, { A: 200, BE: 7.9 }, { A: 238, BE: 7.6 }
    ];
    
    const gx = 80, gy = 40, gw = width - 160, gh = height - 120;
    
    // Axes
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx, gy + gh);
    ctx.lineTo(gx + gw, gy + gh);
    ctx.stroke();
    
    // Curve
    ctx.beginPath();
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 3;
    data.forEach((d, i) => {
      const x = gx + (d.A / 250) * gw;
      const y = gy + gh - (d.BE / 10) * gh;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.stroke();
    
    // Iron peak marker
    const feX = gx + (56 / 250) * gw;
    const feY = gy + gh - (8.8 / 10) * gh;
    ctx.beginPath();
    ctx.arc(feX, feY, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
    
    // Regions
    ctx.fillStyle = 'rgba(34, 197, 94, 0.1)';
    ctx.fillRect(gx, gy, feX - gx, gh);
    ctx.fillStyle = 'rgba(239, 68, 68, 0.1)';
    ctx.fillRect(feX, gy, gx + gw - feX, gh);
    
    // Labels
    ctx.fillStyle = '#f8fafc';
    ctx.font = '12px Inter';
    ctx.textAlign = 'center';
    ctx.fillText('Mass Number (A)', gx + gw / 2, gy + gh + 30);
    ctx.fillText('Fe-56', feX, feY - 15);
    
    ctx.save();
    ctx.translate(25, gy + gh / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Binding Energy per Nucleon (MeV)', 0, 0);
    ctx.restore();
    
    ctx.font = '10px Inter';
    ctx.fillStyle = '#22c55e';
    ctx.fillText('Fusion releases energy', gx + 80, gy + 20);
    ctx.fillStyle = '#ef4444';
    ctx.fillText('Fission releases energy', gx + gw - 80, gy + 20);
    ctx.textAlign = 'left';
  }
}

class FissionSimulation extends Simulation {
  constructor() { super('canvas-fission'); this.phase = 'ready'; this.fragments = []; }
  
  bindControls() {
    document.getElementById('btn-fission')?.addEventListener('click', () => this.triggerFission());
  }
  
  triggerFission() {
    this.phase = 'fission';
    this.fragments = [
      { x: this.width / 2, y: this.height / 2, vx: -3, vy: -1, r: 20, color: '#ef4444' },
      { x: this.width / 2, y: this.height / 2, vx: 3, vy: 1, r: 18, color: '#f59e0b' },
      { x: this.width / 2, y: this.height / 2, vx: 0, vy: -5, r: 4, color: '#64748b' },
      { x: this.width / 2, y: this.height / 2, vx: 1, vy: 4, r: 4, color: '#64748b' },
      { x: this.width / 2, y: this.height / 2, vx: -2, vy: 3, r: 4, color: '#64748b' }
    ];
    
    // Energy release particles
    for (let i = 0; i < 20; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 3;
      this.fragments.push({
        x: this.width / 2, y: this.height / 2,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        r: 2, color: '#fbbf24', isEnergy: true
      });
    }
  }
  
  onReset() { this.phase = 'ready'; this.fragments = []; }
  
  update(dt) {
    if (this.phase !== 'fission') return;
    this.fragments.forEach(f => {
      f.x += f.vx;
      f.y += f.vy;
    });
    this.fragments = this.fragments.filter(f => f.x > -50 && f.x < this.width + 50 && f.y > -50 && f.y < this.height + 50);
  }
  
  draw() {
    const { ctx, width, height, phase, fragments } = this;
    const cx = width / 2, cy = height / 2;
    
    if (phase === 'ready') {
      // U-235 nucleus
      ctx.beginPath();
      ctx.arc(cx, cy, 35, 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444';
      ctx.fill();
      
      // Incoming neutron
      const nx = cx - 100 + (this.time * 30) % 150;
      ctx.beginPath();
      ctx.arc(nx, cy, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#64748b';
      ctx.fill();
      
      ctx.fillStyle = '#f8fafc';
      ctx.font = '14px Inter';
      ctx.textAlign = 'center';
      ctx.fillText('U-235', cx, cy + 60);
      ctx.fillText('neutron', nx, cy - 20);
    } else {
      // Fragments
      fragments.forEach(f => {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = f.color;
        ctx.fill();
      });
    }
    
    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748b';
    ctx.font = '10px Inter';
    ctx.fillText('Fission: Heavy nucleus splits into lighter fragments + neutrons + energy', 10, height - 15);
  }
}

class FusionSimulation extends Simulation {
  constructor() { super('canvas-fusion'); this.phase = 'ready'; this.particles = []; }
  
  bindControls() {
    document.getElementById('btn-fusion')?.addEventListener('click', () => this.triggerFusion());
  }
  
  triggerFusion() {
    this.phase = 'approaching';
    this.fusionTime = 0;
    this.particles = [
      { x: this.width / 2 - 100, y: this.height / 2, vx: 2, vy: 0, r: 15, label: 'D', color: '#3b82f6' },
      { x: this.width / 2 + 100, y: this.height / 2, vx: -2, vy: 0, r: 18, label: 'T', color: '#22c55e' }
    ];
  }
  
  onReset() { this.phase = 'ready'; this.particles = []; }
  
  update(dt) {
    if (this.phase === 'ready') return;
    
    this.fusionTime += dt;
    
    if (this.phase === 'approaching') {
      this.particles.forEach(p => { p.x += p.vx; p.y += p.vy; });
      
      const dist = Math.abs(this.particles[0].x - this.particles[1].x);
      if (dist < 30) {
        this.phase = 'fused';
        const cx = this.width / 2, cy = this.height / 2;
        this.particles = [
          { x: cx, y: cy, vx: 0, vy: 0, r: 22, label: 'He', color: '#f59e0b' },
          { x: cx, y: cy, vx: 3, vy: -4, r: 5, label: 'n', color: '#64748b' }
        ];
        // Energy release
        for (let i = 0; i < 15; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 3 + Math.random() * 2;
          this.particles.push({
            x: cx, y: cy, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
            r: 2, label: '', color: '#fbbf24'
          });
        }
      }
    } else if (this.phase === 'fused') {
      this.particles.forEach(p => { p.x += p.vx; p.y += p.vy; });
    }
  }
  
  draw() {
    const { ctx, width, height, phase, particles } = this;
    
    if (phase === 'ready') {
      ctx.fillStyle = '#3b82f6';
      ctx.beginPath();
      ctx.arc(width / 2 - 60, height / 2, 15, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.arc(width / 2 + 60, height / 2, 18, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#f8fafc';
      ctx.font = '12px Inter';
      ctx.textAlign = 'center';
      ctx.fillText('Deuterium (D)', width / 2 - 60, height / 2 + 40);
      ctx.fillText('Tritium (T)', width / 2 + 60, height / 2 + 40);
    } else {
      particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        if (p.label) {
          ctx.fillStyle = '#fff';
          ctx.font = '10px Inter';
          ctx.textAlign = 'center';
          ctx.fillText(p.label, p.x, p.y + 4);
        }
      });
    }
    
    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748b';
    ctx.font = '10px Inter';
    ctx.fillText('D + T → He + n + 17.6 MeV', 10, height - 15);
  }
}

document.addEventListener('DOMContentLoaded', () => new NuclearController());

