document.addEventListener('DOMContentLoaded', () => {
    // Check if GSAP is loaded and reduced motion is off
    const reducedMotion = localStorage.getItem('pdf2excel_settings') 
        ? JSON.parse(localStorage.getItem('pdf2excel_settings')).reducedMotion 
        : false;

    if (typeof gsap !== 'undefined' && !reducedMotion) {
        
        // Counter animations for stats
        const counters = document.querySelectorAll('.counter');
        counters.forEach(counter => {
            // Initial animation (will be overridden when stats load)
            gsap.from(counter, {
                textContent: 0,
                duration: 2,
                ease: "power1.inOut",
                snap: { textContent: 1 },
                stagger: {
                    each: 0.1,
                    onUpdate: function() {
                        this.targets()[0].innerHTML = Math.ceil(this.targets()[0].textContent);
                    },
                }
            });
        });

        // Floating blobs parallax effect on mouse move
        document.addEventListener('mousemove', (e) => {
            const mouseX = e.clientX / window.innerWidth - 0.5;
            const mouseY = e.clientY / window.innerHeight - 0.5;

            gsap.to('.shape-1', {
                x: mouseX * 50,
                y: mouseY * 50,
                duration: 1,
                ease: "power2.out"
            });
            gsap.to('.shape-2', {
                x: mouseX * -50,
                y: mouseY * -50,
                duration: 1,
                ease: "power2.out"
            });
            gsap.to('.shape-3', {
                x: mouseX * 100,
                y: mouseY * 100,
                duration: 1,
                ease: "power2.out"
            });
        });

        // Button hover animations for glow-btn
        const glowBtns = document.querySelectorAll('.glow-btn');
        glowBtns.forEach(btn => {
            btn.addEventListener('mouseenter', () => {
                gsap.to(btn, { scale: 1.05, duration: 0.2 });
            });
            btn.addEventListener('mouseleave', () => {
                gsap.to(btn, { scale: 1, duration: 0.2 });
            });
        });

    }
});
