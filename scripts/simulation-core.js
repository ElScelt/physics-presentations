/**
 * Physics Simulations - Core Framework
 * Handles canvas management, animation loops, and visibility
 */

// ============================================
// SIMULATION MANAGER
// ============================================

class SimulationManager {
  constructor() {
    this.simulations = new Map();
    this.activeSimulation = null;
    this.isPaused = false;
  }

  register(id, simulation) {
    this.simulations.set(id, simulation);
  }

  activate(id) {
    // Deactivate current
    if (this.activeSimulation) {
      const current = this.simulations.get(this.activeSimulation);
      if (current) current.deactivate();
    }

    // Activate new
    this.activeSimulation = id;
    const simulation = this.simulations.get(id);
    if (simulation) {
      simulation.activate();
    }
  }

  pause() {
    this.isPaused = true;
  }

  resume() {
    this.isPaused = false;
  }

  toggle() {
    this.isPaused = !this.isPaused;
    return this.isPaused;
  }

  resetCurrent() {
    if (this.activeSimulation) {
      const simulation = this.simulations.get(this.activeSimulation);
      if (simulation) simulation.reset();
    }
  }
}

// Global instance
window.simulationManager = new SimulationManager();

// ============================================
// BASE SIMULATION CLASS
// ============================================

class Simulation {
  constructor(canvasId, options = {}) {
    this.canvasId = canvasId;
    this.canvas = null;
    this.ctx = null;
    this.dpr = window.devicePixelRatio || 1;
    this.width = 0;
    this.height = 0;
    this.time = 0;
    this.deltaTime = 0;
    this.lastFrameTime = 0;
    this.isActive = false;
    this.animationId = null;
    this.resizeObserver = null;
    
    // Options
    this.bgColor = options.bgColor || '#0f1015';
    this.showFPS = options.showFPS || false;
    this.frameCount = 0;
    this.fps = 0;
    this.fpsUpdateTime = 0;

    // Defer initialization
    this.initialized = false;
  }

  /**
   * Initialize the simulation - call this when ready
   */
  init() {
    this.canvas = document.getElementById(this.canvasId);
    if (!this.canvas) {
      console.warn(`Canvas not found: ${this.canvasId}`);
      return false;
    }

    this.ctx = this.canvas.getContext('2d');
    
    // Set up resize observer for proper dimension handling
    this.resizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        if (entry.target === this.canvas) {
          this.handleResize();
        }
      }
    });
    this.resizeObserver.observe(this.canvas);

    // Initial resize
    this.handleResize();
    
    // Bind controls if defined
    if (this.bindControls) {
      this.bindControls();
    }

    this.initialized = true;
    return true;
  }

  /**
   * Handle canvas resize
   */
  handleResize() {
    if (!this.canvas) return;

    const rect = this.canvas.getBoundingClientRect();
    
    // Only update if we have valid dimensions
    if (rect.width > 0 && rect.height > 0) {
      this.width = rect.width;
      this.height = rect.height;
      
      // Set canvas resolution for crisp rendering
      this.canvas.width = Math.floor(rect.width * this.dpr);
      this.canvas.height = Math.floor(rect.height * this.dpr);
      
      // Reset transform and scale for DPR
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      
      // Call resize hook if defined
      if (this.onResize) {
        this.onResize(this.width, this.height);
      }
    }
  }

  /**
   * Activate simulation (start animation loop)
   */
  activate() {
    if (!this.initialized) {
      this.init();
    }
    
    this.isActive = true;
    this.lastFrameTime = performance.now();
    
    // Force a resize check when becoming active
    this.handleResize();
    
    // Start animation loop
    this.animate();
  }

  /**
   * Deactivate simulation (stop animation loop)
   */
  deactivate() {
    this.isActive = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  /**
   * Main animation loop
   */
  animate() {
    if (!this.isActive) return;

    const now = performance.now();
    this.deltaTime = (now - this.lastFrameTime) / 1000;
    this.lastFrameTime = now;
    
    // Cap delta time to prevent huge jumps
    if (this.deltaTime > 0.1) this.deltaTime = 0.016;

    // FPS calculation
    this.frameCount++;
    if (now - this.fpsUpdateTime > 1000) {
      this.fps = this.frameCount;
      this.frameCount = 0;
      this.fpsUpdateTime = now;
    }

    // Only update and draw if dimensions are valid
    if (this.width > 0 && this.height > 0) {
      // Clear canvas
      this.clear();
      
      // Update physics if not paused
      if (!window.simulationManager.isPaused) {
        this.time += this.deltaTime;
        this.update(this.deltaTime);
      }
      
      // Always draw
      this.draw();
      
      // Show FPS if enabled
      if (this.showFPS) {
        this.drawFPS();
      }
    }

    this.animationId = requestAnimationFrame(() => this.animate());
  }

  /**
   * Clear the canvas
   */
  clear() {
    this.ctx.fillStyle = this.bgColor;
    this.ctx.fillRect(0, 0, this.width, this.height);
  }

  /**
   * Draw FPS counter
   */
  drawFPS() {
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    this.ctx.font = '11px monospace';
    this.ctx.textAlign = 'right';
    this.ctx.fillText(`${this.fps} FPS`, this.width - 10, 20);
    this.ctx.textAlign = 'left';
  }

  /**
   * Reset simulation to initial state
   */
  reset() {
    this.time = 0;
    if (this.onReset) {
      this.onReset();
    }
  }

  /**
   * Override these methods in subclasses
   */
  update(dt) {}
  draw() {}

  /**
   * Cleanup
   */
  destroy() {
    this.deactivate();
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  }
}

// ============================================
// DRAWING UTILITIES
// ============================================

const DrawUtils = {
  /**
   * Draw a line with glow effect
   */
  glowLine(ctx, points, color, lineWidth = 2, glowAmount = 10) {
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = glowAmount;
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    ctx.beginPath();
    points.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
    ctx.restore();
  },

  /**
   * Draw a circle with optional glow
   */
  circle(ctx, x, y, radius, fillColor, strokeColor = null, glow = false) {
    ctx.save();
    if (glow) {
      ctx.shadowColor = fillColor;
      ctx.shadowBlur = 15;
    }
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    if (fillColor) {
      ctx.fillStyle = fillColor;
      ctx.fill();
    }
    if (strokeColor) {
      ctx.strokeStyle = strokeColor;
      ctx.stroke();
    }
    ctx.restore();
  },

  /**
   * Draw text with consistent styling
   */
  text(ctx, text, x, y, options = {}) {
    const {
      color = '#f8fafc',
      font = '14px Inter',
      align = 'left',
      baseline = 'middle'
    } = options;
    
    ctx.save();
    ctx.fillStyle = color;
    ctx.font = font;
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    ctx.fillText(text, x, y);
    ctx.restore();
  },

  /**
   * Draw a grid overlay
   */
  grid(ctx, width, height, spacing = 50, color = 'rgba(255,255,255,0.03)') {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    
    for (let x = 0; x <= width; x += spacing) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    
    for (let y = 0; y <= height; y += spacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.restore();
  },

  /**
   * Draw an arrow
   */
  arrow(ctx, fromX, fromY, toX, toY, color = '#fff', headSize = 10) {
    const angle = Math.atan2(toY - fromY, toX - fromX);
    
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2;
    
    // Line
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.stroke();
    
    // Arrowhead
    ctx.beginPath();
    ctx.moveTo(toX, toY);
    ctx.lineTo(
      toX - headSize * Math.cos(angle - Math.PI / 6),
      toY - headSize * Math.sin(angle - Math.PI / 6)
    );
    ctx.lineTo(
      toX - headSize * Math.cos(angle + Math.PI / 6),
      toY - headSize * Math.sin(angle + Math.PI / 6)
    );
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },

  /**
   * Create a gradient
   */
  gradient(ctx, x1, y1, x2, y2, colorStops) {
    const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
    colorStops.forEach(([offset, color]) => {
      gradient.addColorStop(offset, color);
    });
    return gradient;
  }
};

// ============================================
// PHYSICS UTILITIES
// ============================================

const PhysicsUtils = {
  /**
   * Linear interpolation
   */
  lerp(a, b, t) {
    return a + (b - a) * t;
  },

  /**
   * Clamp value between min and max
   */
  clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  },

  /**
   * Map value from one range to another
   */
  map(value, inMin, inMax, outMin, outMax) {
    return outMin + (outMax - outMin) * ((value - inMin) / (inMax - inMin));
  },

  /**
   * Calculate distance between two points
   */
  distance(x1, y1, x2, y2) {
    return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
  },

  /**
   * Normalize angle to [-PI, PI]
   */
  normalizeAngle(angle) {
    while (angle > Math.PI) angle -= Math.PI * 2;
    while (angle < -Math.PI) angle += Math.PI * 2;
    return angle;
  },

  /**
   * Vector operations
   */
  vec: {
    add(a, b) { return { x: a.x + b.x, y: a.y + b.y }; },
    sub(a, b) { return { x: a.x - b.x, y: a.y - b.y }; },
    scale(v, s) { return { x: v.x * s, y: v.y * s }; },
    mag(v) { return Math.sqrt(v.x * v.x + v.y * v.y); },
    normalize(v) {
      const m = PhysicsUtils.vec.mag(v);
      return m > 0 ? { x: v.x / m, y: v.y / m } : { x: 0, y: 0 };
    },
    dot(a, b) { return a.x * b.x + a.y * b.y; }
  }
};

// ============================================
// EXPORT FOR MODULES
// ============================================

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { Simulation, SimulationManager, DrawUtils, PhysicsUtils };
}

