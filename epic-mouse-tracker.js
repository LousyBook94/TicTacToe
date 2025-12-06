// 🎯 CLEAN MOUSE TRACKING SYSTEM - ELEGANT & MINIMAL! ✨🌟

class CleanMouseTracker {
    constructor() {
        this.body = document.body;
        this.lastMouseX = 0;
        this.lastMouseY = 0;
        this.mouseTrail = [];
        
        this.initializeTracking();
        console.log('🎯 Clean Mouse Tracker Activated! (◕‿◕)ノ ✨');
    }
    
    initializeTracking() {
        // Throttle mouse move updates to improve performance
        let throttleTimer = null;
        document.addEventListener('mousemove', (e) => {
            if (throttleTimer === null) {
                throttleTimer = setTimeout(() => {
                    this.handleMouseMove(e);
                    throttleTimer = null;
                }, 16); // ~60fps throttling
            }
        }, { passive: true });
        
        document.addEventListener('click', (e) => {
            this.createClickEffect(e.clientX, e.clientY);
        });
    }
    
    handleMouseMove(e) {
        const mouseX = e.clientX;
        const mouseY = e.clientY;
        const xPercent = (mouseX / window.innerWidth) * 100;
        const yPercent = (mouseY / window.innerHeight) * 100;
        
        // Calculate subtle movement intensity
        const velocity = Math.sqrt(
            Math.pow(mouseX - this.lastMouseX, 2) + 
            Math.pow(mouseY - this.lastMouseY, 2)
        );
        const intensity = Math.min(velocity / 300, 0.3); // Max 0.3 for subtle effect
        
        // Update CSS variables for background effects
        this.body.style.setProperty('--mouse-x', `${xPercent}%`);
        this.body.style.setProperty('--mouse-y', `${yPercent}%`);
        this.body.style.setProperty('--mouse-intensity', `${intensity}`);
        
        this.lastMouseX = mouseX;
        this.lastMouseY = mouseY;
        
        // Create minimal trail effect
        if (velocity > 80 && Math.random() < 0.4) {
            this.createTrailParticle(mouseX, mouseY, intensity);
        }
    }
    
    createTrailParticle(x, y, intensity) {
        const particle = document.createElement('div');
        particle.style.cssText = `
            position: fixed;
            left: ${x}px;
            top: ${y}px;
            width: ${2 + intensity * 4}px;
            height: ${2 + intensity * 4}px;
            background: rgba(0, 217, 255, ${0.2 + intensity * 0.3});
            border-radius: 50%;
            pointer-events: none;
            z-index: 1000;
            transform: translate(-50%, -50%);
            animation: trailFloat 2s ease-out forwards;
        `;
        
        document.body.appendChild(particle);
        
        setTimeout(() => {
            if (particle.parentNode) {
                particle.parentNode.removeChild(particle);
            }
        }, 2000);
    }
    
    createClickEffect(x, y) {
        // Simple ripple effect on click
        const ripple = document.createElement('div');
        ripple.style.cssText = `
            position: fixed;
            left: ${x}px;
            top: ${y}px;
            width: 10px;
            height: 10px;
            border: 2px solid rgba(0, 217, 255, 0.4);
            border-radius: 50%;
            pointer-events: none;
            z-index: 1001;
            transform: translate(-50%, -50%);
            animation: clickRipple 0.6s ease-out forwards;
        `;
        
        document.body.appendChild(ripple);
        
        setTimeout(() => {
            if (ripple.parentNode) {
                ripple.parentNode.removeChild(ripple);
            }
        }, 600);
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        new CleanMouseTracker();
    }, 100);
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes trailFloat {
        0% {
            opacity: 0.4;
            transform: translate(-50%, -50%) scale(1);
        }
        100% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.2) translateY(-40px);
        }
    }
    
    @keyframes clickRipple {
        0% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1);
        }
        100% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(8);
        }
    }
`;
document.head.appendChild(style);

console.log(`
🎯 CLEAN MOUSE TRACKING LOADED! ✨
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🖱️ Subtle mouse tracking effects
🎨 Minimal background response
⚡ Performance optimized
🌟 Elegant & clean design

Enjoy! (◕‿◕)ノ
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`);