# Contributing to Physics Presentations

Thank you for your interest in contributing to Physics Presentations! This document provides guidelines and information for contributors.

## How to Contribute

### Reporting Issues

If you find a bug or have a suggestion:

1. Check if the issue already exists in the [Issues](https://github.com/ElScelt/physics-presentations/issues) section
2. If not, create a new issue with:
   - A clear, descriptive title
   - Steps to reproduce (for bugs)
   - Expected vs actual behavior
   - Browser and OS information

### Submitting Changes

1. **Fork** the repository
2. **Create a branch** for your feature: `git checkout -b feature/your-feature-name`
3. **Make your changes** following the code style guidelines below
4. **Test** your changes across different browsers
5. **Commit** with clear, descriptive messages
6. **Push** to your fork and submit a **Pull Request**

## Code Style Guidelines

### JavaScript

- Use ES6+ features (arrow functions, template literals, destructuring)
- Follow the existing simulation class structure
- Add comments for complex physics calculations
- Use meaningful variable names

### CSS

- Follow the existing design system variables in `styles/design-system.css`
- Use CSS custom properties for colors and spacing
- Mobile-first responsive design

### HTML

- Semantic HTML5 elements
- Accessible markup (ARIA labels where needed)
- Valid HTML (no unclosed tags)

## Adding a New Presentation

To add a new physics topic:

1. Create a new folder in `presentations/` with your topic name
2. Create the required files:
   - `index.html` - Presentation structure
   - `[topic].js` - Simulation logic
   - `styles.css` - Topic-specific styles (imports shared styles)

3. Follow the existing presentation structure:
   - Title slide
   - 6-8 content slides with simulations
   - Summary slide

4. Add your presentation to:
   - Main `index.html` (presentation cards)
   - `README.md` (presentations table)

### Simulation Class Structure

```javascript
class YourSimulation extends Simulation {
  constructor() {
    super('canvas-id');
    // Initialize properties
  }
  
  bindControls() {
    // Connect HTML controls to simulation
  }
  
  onReset() {
    // Reset simulation state
  }
  
  update(dt) {
    // Physics calculations (dt = delta time)
  }
  
  draw() {
    // Render to canvas
  }
}
```

## Physics Accuracy

- Ensure simulations are physically accurate
- Include relevant equations in the presentation
- Cite sources for complex physics
- Consider edge cases and boundary conditions

## Testing

Before submitting:

1. Test in multiple browsers (Chrome, Firefox, Safari, Edge)
2. Test responsive design at various viewport sizes
3. Verify all simulations run smoothly
4. Check that math renders correctly (KaTeX)

## Questions?

Feel free to open an issue for any questions about contributing.

---

Thank you for helping make physics education more accessible!

