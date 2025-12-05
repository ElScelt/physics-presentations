/**
 * Optics - Interactive Simulations
 */

class OpticsPresentationController {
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
    if (index === this.currentSlide) return;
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
      dot.classList.toggle('active', i === this.currentSlide);
      dot.classList.toggle('completed', i < this.currentSlide);
    });
    document.getElementById('btn-prev').disabled = this.currentSlide === 0;
    document.getElementById('btn-next').disabled = this.currentSlide === this.totalSlides - 1;
  }
  
  activateCurrentSlide() { window.simulationManager?.activate(this.currentSlide + 1); }
  
  initSimulations() {
    const sims = {
      2: new ReflectionSimulation(),
      3: new RefractionSimulation(),
      4: new TIRSimulation(),
      5: new ConvexLensSimulation(),
      6: new ConcaveLensSimulation(),
      7: new PrismSimulation()
    };
    Object.entries(sims).forEach(([id, sim]) => window.simulationManager.register(parseInt(id), sim));
  }
}

class ReflectionSimulation extends Simulation {
  constructor() { super('canvas-reflection'); this.angle = 45; }
  
  bindControls() {
    const s = document.getElementById('ctrl-incident'), v = document.getElementById('val-incident');
    s?.addEventListener('input', e => { this.angle = +e.target.value; if(v) v.textContent = e.target.value; });
  }
  
  draw() {
    const { ctx, width, height, angle } = this;
    const mirrorY = height * 0.7;
    const hitX = width / 2;
    
    // Mirror
    ctx.fillStyle = '#475569';
    ctx.fillRect(100, mirrorY, width - 200, 10);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fillRect(100, mirrorY, width - 200, 5);
    
    // Normal
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(hitX, mirrorY - 120);
    ctx.lineTo(hitX, mirrorY + 30);
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Incident ray
    const rad = angle * Math.PI / 180;
    const rayLen = 150;
    const startX = hitX - rayLen * Math.sin(rad);
    const startY = mirrorY - rayLen * Math.cos(rad);
    
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(hitX, mirrorY);
    ctx.stroke();
    DrawUtils.arrow(ctx, startX, startY, hitX, mirrorY, '#3b82f6', 8);
    
    // Reflected ray
    const endX = hitX + rayLen * Math.sin(rad);
    const endY = mirrorY - rayLen * Math.cos(rad);
    
    ctx.strokeStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(hitX, mirrorY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    DrawUtils.arrow(ctx, hitX, mirrorY, endX, endY, '#f59e0b', 8);
    
    // Angle arcs
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(hitX, mirrorY, 30, -Math.PI/2 - rad, -Math.PI/2);
    ctx.stroke();
    
    ctx.strokeStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(hitX, mirrorY, 35, -Math.PI/2, -Math.PI/2 + rad);
    ctx.stroke();
    
    // Labels
    ctx.fillStyle = '#3b82f6';
    ctx.font = '12px Inter';
    ctx.fillText(`θi = ${angle}°`, hitX - 60, mirrorY - 50);
    ctx.fillStyle = '#f59e0b';
    ctx.fillText(`θr = ${angle}°`, hitX + 20, mirrorY - 50);
  }
}

class RefractionSimulation extends Simulation {
  constructor() { super('canvas-refraction'); this.angle = 30; this.n2 = 1.5; }
  
  bindControls() {
    const s1 = document.getElementById('ctrl-refangle'), v1 = document.getElementById('val-refangle');
    s1?.addEventListener('input', e => { this.angle = +e.target.value; if(v1) v1.textContent = e.target.value; });
    const s2 = document.getElementById('ctrl-n2'), v2 = document.getElementById('val-n2');
    s2?.addEventListener('input', e => { this.n2 = +e.target.value/100; if(v2) v2.textContent = (e.target.value/100).toFixed(2); });
  }
  
  draw() {
    const { ctx, width, height, angle, n2 } = this;
    const interfaceY = height / 2;
    const hitX = width / 2;
    const n1 = 1.0;
    
    // Media
    ctx.fillStyle = 'rgba(59, 130, 246, 0.1)';
    ctx.fillRect(0, 0, width, interfaceY);
    ctx.fillStyle = 'rgba(59, 130, 246, 0.3)';
    ctx.fillRect(0, interfaceY, width, height - interfaceY);
    
    // Interface
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, interfaceY);
    ctx.lineTo(width, interfaceY);
    ctx.stroke();
    
    // Normal
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(hitX, interfaceY - 100);
    ctx.lineTo(hitX, interfaceY + 100);
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Incident ray
    const rad1 = angle * Math.PI / 180;
    const rayLen = 120;
    
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 3;
    DrawUtils.arrow(ctx, hitX - rayLen * Math.sin(rad1), interfaceY - rayLen * Math.cos(rad1), hitX, interfaceY, '#3b82f6', 8);
    
    // Snell's law
    const sinTheta2 = (n1 / n2) * Math.sin(rad1);
    
    if (Math.abs(sinTheta2) <= 1) {
      const rad2 = Math.asin(sinTheta2);
      DrawUtils.arrow(ctx, hitX, interfaceY, hitX + rayLen * Math.sin(rad2), interfaceY + rayLen * Math.cos(rad2), '#f59e0b', 8);
      
      ctx.fillStyle = '#f8fafc';
      ctx.font = '11px JetBrains Mono';
      ctx.fillText(`θ2 = ${(rad2 * 180 / Math.PI).toFixed(1)}°`, hitX + 30, interfaceY + 60);
    }
    
    // Labels
    ctx.fillStyle = '#64748b';
    ctx.font = '11px Inter';
    ctx.fillText(`n1 = ${n1.toFixed(1)} (air)`, 10, 25);
    ctx.fillText(`n2 = ${n2.toFixed(2)} (glass)`, 10, interfaceY + 25);
    ctx.fillText(`θ1 = ${angle}°`, hitX - 50, interfaceY - 60);
  }
}

class TIRSimulation extends Simulation {
  constructor() { super('canvas-tir'); this.angle = 30; }
  
  bindControls() {
    const s = document.getElementById('ctrl-tirangle'), v = document.getElementById('val-tirangle');
    s?.addEventListener('input', e => { this.angle = +e.target.value; if(v) v.textContent = e.target.value; });
  }
  
  draw() {
    const { ctx, width, height, angle } = this;
    const interfaceY = height / 2;
    const hitX = width / 2;
    const n1 = 1.5, n2 = 1.0;
    const criticalAngle = Math.asin(n2 / n1) * 180 / Math.PI;
    
    // Media (denser on top for TIR)
    ctx.fillStyle = 'rgba(59, 130, 246, 0.4)';
    ctx.fillRect(0, 0, width, interfaceY);
    ctx.fillStyle = 'rgba(59, 130, 246, 0.1)';
    ctx.fillRect(0, interfaceY, width, height - interfaceY);
    
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, interfaceY);
    ctx.lineTo(width, interfaceY);
    ctx.stroke();
    
    // Normal
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(hitX, interfaceY - 100);
    ctx.lineTo(hitX, interfaceY + 100);
    ctx.stroke();
    ctx.setLineDash([]);
    
    const rad1 = angle * Math.PI / 180;
    const rayLen = 100;
    
    // Incident ray (from dense medium)
    DrawUtils.arrow(ctx, hitX - rayLen * Math.sin(rad1), interfaceY - rayLen * Math.cos(rad1), hitX, interfaceY, '#3b82f6', 8);
    
    if (angle < criticalAngle) {
      // Refraction
      const sinTheta2 = (n1 / n2) * Math.sin(rad1);
      const rad2 = Math.asin(sinTheta2);
      DrawUtils.arrow(ctx, hitX, interfaceY, hitX + rayLen * Math.sin(rad2), interfaceY + rayLen * Math.cos(rad2), '#f59e0b', 8);
    } else {
      // Total internal reflection
      DrawUtils.arrow(ctx, hitX, interfaceY, hitX + rayLen * Math.sin(rad1), interfaceY - rayLen * Math.cos(rad1), '#ef4444', 8);
    }
    
    // Info
    ctx.fillStyle = '#64748b';
    ctx.font = '11px JetBrains Mono';
    ctx.fillText(`Critical angle: ${criticalAngle.toFixed(1)}°`, 10, 25);
    ctx.fillStyle = angle >= criticalAngle ? '#ef4444' : '#22c55e';
    ctx.fillText(angle >= criticalAngle ? 'Total Internal Reflection' : 'Refraction', 10, 45);
  }
}

class ConvexLensSimulation extends Simulation {
  constructor() { super('canvas-convex'); this.objDist = 150; this.f = 80; }
  
  bindControls() {
    const s = document.getElementById('ctrl-objdist'), v = document.getElementById('val-objdist');
    s?.addEventListener('input', e => { this.objDist = +e.target.value; if(v) v.textContent = e.target.value; });
  }
  
  draw() {
    const { ctx, width, height, objDist, f } = this;
    const lensX = width / 2;
    const cy = height / 2;
    
    // Principal axis
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(width, cy);
    ctx.stroke();
    
    // Lens
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lensX, cy - 80);
    ctx.quadraticCurveTo(lensX + 15, cy, lensX, cy + 80);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(lensX, cy - 80);
    ctx.quadraticCurveTo(lensX - 15, cy, lensX, cy + 80);
    ctx.stroke();
    
    // Focal points
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.arc(lensX - f, cy, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(lensX + f, cy, 5, 0, Math.PI * 2); ctx.fill();
    
    // Object
    const objX = lensX - objDist;
    const objH = 50;
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(objX, cy);
    ctx.lineTo(objX, cy - objH);
    ctx.stroke();
    DrawUtils.arrow(ctx, objX, cy, objX, cy - objH, '#22c55e', 8);
    
    // Image calculation
    const di = (f * objDist) / (objDist - f);
    const m = -di / objDist;
    const imgH = objH * m;
    
    if (di > 0 && di < 500) {
      const imgX = lensX + di;
      // Image
      ctx.strokeStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(imgX, cy);
      ctx.lineTo(imgX, cy - imgH);
      ctx.stroke();
      
      // Ray from object top through lens center
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(objX, cy - objH);
      ctx.lineTo(imgX, cy - imgH);
      ctx.stroke();
      
      // Parallel ray to focal point
      ctx.beginPath();
      ctx.moveTo(objX, cy - objH);
      ctx.lineTo(lensX, cy - objH);
      ctx.lineTo(imgX, cy - imgH);
      ctx.stroke();
    }
    
    ctx.fillStyle = '#64748b';
    ctx.font = '10px JetBrains Mono';
    ctx.fillText(`f = ${f}px`, lensX + f - 15, cy + 20);
    ctx.fillText(`do = ${objDist}px`, objX - 10, cy + 20);
    if (di > 0) ctx.fillText(`di = ${di.toFixed(0)}px  M = ${m.toFixed(2)}`, lensX + 10, 25);
  }
}

class ConcaveLensSimulation extends Simulation {
  constructor() { super('canvas-concave'); this.objDist = 150; this.f = -80; }
  
  bindControls() {
    const s = document.getElementById('ctrl-objdist2'), v = document.getElementById('val-objdist2');
    s?.addEventListener('input', e => { this.objDist = +e.target.value; if(v) v.textContent = e.target.value; });
  }
  
  draw() {
    const { ctx, width, height, objDist, f } = this;
    const lensX = width / 2;
    const cy = height / 2;
    
    // Axis
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(width, cy);
    ctx.stroke();
    
    // Concave lens
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lensX, cy - 80);
    ctx.quadraticCurveTo(lensX - 15, cy, lensX, cy + 80);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(lensX, cy - 80);
    ctx.quadraticCurveTo(lensX + 15, cy, lensX, cy + 80);
    ctx.stroke();
    
    // Virtual focal point
    ctx.fillStyle = 'rgba(245, 158, 11, 0.5)';
    ctx.beginPath(); ctx.arc(lensX + f, cy, 5, 0, Math.PI * 2); ctx.fill();
    
    // Object
    const objX = lensX - objDist;
    const objH = 50;
    DrawUtils.arrow(ctx, objX, cy, objX, cy - objH, '#22c55e', 8);
    
    // Image (always virtual, upright, smaller)
    const di = (f * objDist) / (objDist - f);
    const m = -di / objDist;
    const imgH = objH * m;
    const imgX = lensX + di;
    
    // Virtual image (dashed)
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(imgX, cy);
    ctx.lineTo(imgX, cy - imgH);
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Rays
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(objX, cy - objH);
    ctx.lineTo(lensX, cy - objH);
    ctx.lineTo(width, cy - objH + (lensX - (lensX + f)) * objH / Math.abs(f));
    ctx.stroke();
    
    ctx.fillStyle = '#64748b';
    ctx.font = '10px JetBrains Mono';
    ctx.fillText('Virtual image (upright, smaller)', 10, 25);
  }
}

class PrismSimulation extends Simulation {
  constructor() { super('canvas-prism'); this.prismAngle = 60; }
  
  bindControls() {
    const s = document.getElementById('ctrl-prismangle'), v = document.getElementById('val-prismangle');
    s?.addEventListener('input', e => { this.prismAngle = +e.target.value; if(v) v.textContent = e.target.value; });
  }
  
  draw() {
    const { ctx, width, height, prismAngle } = this;
    const cx = width / 2;
    const cy = height / 2;
    const size = 100;
    
    // Prism triangle
    const angle = prismAngle * Math.PI / 180;
    const h = size * Math.sin(angle / 2);
    const base = size * Math.cos(angle / 2);
    
    ctx.beginPath();
    ctx.moveTo(cx, cy - h);
    ctx.lineTo(cx - base, cy + size * 0.3);
    ctx.lineTo(cx + base, cy + size * 0.3);
    ctx.closePath();
    ctx.fillStyle = 'rgba(59, 130, 246, 0.2)';
    ctx.fill();
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // White light in
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(50, cy - 20);
    ctx.lineTo(cx - base * 0.5, cy - h * 0.3);
    ctx.stroke();
    
    // Spectrum out
    const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6'];
    const spreadAngle = prismAngle / 3;
    
    colors.forEach((color, i) => {
      const a = (i - 2.5) * spreadAngle / colors.length * Math.PI / 180;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + base * 0.5, cy);
      ctx.lineTo(cx + base * 0.5 + 150 * Math.cos(a + 0.3), cy + 150 * Math.sin(a + 0.3));
      ctx.stroke();
    });
    
    ctx.fillStyle = '#64748b';
    ctx.font = '10px Inter';
    ctx.fillText('White light', 50, cy - 30);
    ctx.fillText('Spectrum', width - 100, cy + 60);
  }
}

document.addEventListener('DOMContentLoaded', () => new OpticsPresentationController());

