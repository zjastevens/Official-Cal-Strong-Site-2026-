/* =========================================
   Atlas Interactive Climbing Animation
   Makes Atlas climb the hero text and swing on letters
   ========================================= */

class AtlasClimber {
    constructor() {
        this.atlas = null;
        this.currentLetterIndex = 0;
        this.letters = [];
        this.isClimbing = false;
        this.position = { x: 100, y: window.innerHeight - 200 };
        this.velocity = { x: 0, y: 0 };
        this.targetLetter = null;
        this.climbingSpeed = 2;
        this.swingAmplitude = 15;
        this.swingPhase = 0;
        
        this.init();
    }
    
    init() {
        // Create Atlas climber element
        this.createAtlas();
        
        // Find all large letters in hero text
        this.findClimbableLetters();
        
        // Start climbing sequence after page loads
        setTimeout(() => this.startClimbing(), 2000);
        
        // Make letters interactive
        this.makeLettersInteractive();
        
        // Animation loop
        this.animate();
    }
    
    createAtlas() {
        this.atlas = document.createElement('div');
        this.atlas.id = 'climbingAtlas';
        this.atlas.innerHTML = `
            <img src="images/atlas/atlas-avatar.png" alt="Atlas climbing" 
                 style="width: 80px; height: 80px; object-fit: cover; border-radius: 50%; 
                        border: 3px solid var(--green); box-shadow: 0 4px 20px rgba(45,140,60,.4);">
        `;
        this.atlas.style.cssText = `
            position: fixed;
            z-index: 9996;
            pointer-events: all;
            transition: transform 0.1s ease-out;
            cursor: pointer;
            left: ${this.position.x}px;
            bottom: ${window.innerHeight - this.position.y}px;
        `;
        
        // Click to make Atlas jump to next letter
        this.atlas.addEventListener('click', () => this.jumpToNextLetter());
        
        document.body.appendChild(this.atlas);
    }
    
    findClimbableLetters() {
        // Target the hero h1 text
        const heroTitle = document.querySelector('.hero h1');
        if (!heroTitle) return;
        
        // Get all text content and wrap each letter in a span
        const lines = heroTitle.querySelectorAll('.line-inner');
        
        lines.forEach(line => {
            const text = line.textContent;
            let wrappedHTML = '';
            
            for (let i = 0; i < text.length; i++) {
                const char = text[i];
                if (char.trim()) {
                    wrappedHTML += `<span class="climbable-letter" data-char="${char}">${char}</span>`;
                } else {
                    wrappedHTML += char;
                }
            }
            
            line.innerHTML = wrappedHTML;
        });
        
        // Collect all climbable letters
        this.letters = Array.from(document.querySelectorAll('.climbable-letter'));
        
        // Add hover effect
        this.letters.forEach((letter, index) => {
            letter.style.cssText = `
                display: inline-block;
                transition: all 0.3s;
                position: relative;
            `;
            
            letter.addEventListener('mouseenter', () => {
                letter.style.color = 'var(--green-bright)';
                letter.style.transform = 'scale(1.2) translateY(-5px)';
                this.targetLetter = letter;
                this.currentLetterIndex = index;
            });
            
            letter.addEventListener('mouseleave', () => {
                letter.style.color = '';
                letter.style.transform = '';
            });
        });
    }
    
    makeLettersInteractive() {
        this.letters.forEach((letter, index) => {
            letter.addEventListener('click', () => {
                this.climbToLetter(index);
            });
        });
    }
    
    startClimbing() {
        this.isClimbing = true;
        this.climbToLetter(0);
    }
    
    climbToLetter(index) {
        if (index >= this.letters.length) {
            index = 0; // Loop back to start
        }
        
        this.targetLetter = this.letters[index];
        this.currentLetterIndex = index;
        
        // Highlight target letter
        this.letters.forEach(l => {
            l.style.color = '';
            l.style.transform = '';
        });
        
        this.targetLetter.style.color = 'var(--green-bright)';
        this.targetLetter.style.transform = 'scale(1.3) translateY(-8px)';
        
        // Animate Atlas climbing to this letter
        const rect = this.targetLetter.getBoundingClientRect();
        const targetX = rect.left + rect.width / 2 - 40;
        const targetY = rect.top + rect.height / 2 - 40;
        
        this.animateToPosition(targetX, targetY);
    }
    
    jumpToNextLetter() {
        const nextIndex = (this.currentLetterIndex + 1) % this.letters.length;
        this.climbToLetter(nextIndex);
    }
    
    animateToPosition(targetX, targetY) {
        const startX = this.position.x;
        const startY = this.position.y;
        const duration = 1500; // ms
        const startTime = Date.now();
        
        const climb = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function for smooth movement
            const easeInOutCubic = progress < 0.5
                ? 4 * progress * progress * progress
                : 1 - Math.pow(-2 * progress + 2, 3) / 2;
            
            // Calculate position with swing effect
            const swingOffset = Math.sin(progress * Math.PI * 6) * this.swingAmplitude * (1 - progress);
            
            this.position.x = startX + (targetX - startX) * easeInOutCubic + swingOffset;
            this.position.y = startY + (targetY - startY) * easeInOutCubic;
            
            // Update Atlas position
            this.atlas.style.left = `${this.position.x}px`;
            this.atlas.style.top = `${this.position.y}px`;
            
            // Add rotation during swing
            const rotation = swingOffset * 0.5;
            this.atlas.style.transform = `rotate(${rotation}deg)`;
            
            if (progress < 1) {
                requestAnimationFrame(climb);
            } else {
                // Reached target - reset rotation
                this.atlas.style.transform = 'rotate(0deg)';
                
                // Auto-continue climbing after a pause
                if (this.isClimbing) {
                    setTimeout(() => this.jumpToNextLetter(), 2000);
                }
            }
        };
        
        climb();
    }
    
    animate() {
        // Continuous animation loop for subtle movements
        this.swingPhase += 0.05;
        
        // Gentle breathing/hovering effect when idle
        if (!this.isClimbing || this.velocity.x === 0 && this.velocity.y === 0) {
            const hover = Math.sin(this.swingPhase) * 3;
            const currentTransform = this.atlas.style.transform.replace(/translateY\([^)]+\)/, '');
            this.atlas.style.transform = currentTransform + ` translateY(${hover}px)`;
        }
        
        requestAnimationFrame(() => this.animate());
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        // Only init on homepage
        if (window.location.pathname === '/' || window.location.pathname === '/index.html') {
            new AtlasClimber();
        }
    });
} else {
    if (window.location.pathname === '/' || window.location.pathname === '/index.html') {
        new AtlasClimber();
    }
}
