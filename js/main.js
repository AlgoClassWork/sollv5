document.addEventListener('DOMContentLoaded', () => {
    
    // ========================================
    // HERO ANIMATIONS (Direct Init)
    // ========================================
    initHeroAnimations();

    // Failsafe: Trigger animations immediately
    setTimeout(() => {
        if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
    }, 500);

    // ========================================
    // CUSTOM CURSOR - SIMPLE & WORKING
    // ========================================
    const cursor = document.getElementById('custom-cursor');
    const follower = document.getElementById('cursor-follower');

    if (cursor && follower && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        
        // Hide system cursor
        document.body.style.cursor = 'none';
        document.querySelectorAll('a, button').forEach(el => el.style.cursor = 'none');

        let mouseX = 0, mouseY = 0;
        let followerX = 0, followerY = 0;

        // Show cursor on first move
        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;

            // Show cursors
            cursor.style.opacity = '1';
            follower.style.opacity = '1';

            // Move main cursor instantly
            cursor.style.left = mouseX + 'px';
            cursor.style.top = mouseY + 'px';
        });

        // Smooth follower animation
        function animateFollower() {
            followerX += (mouseX - followerX) * 0.1;
            followerY += (mouseY - followerY) * 0.1;
            
            follower.style.left = followerX + 'px';
            follower.style.top = followerY + 'px';
            
            requestAnimationFrame(animateFollower);
        }
        animateFollower();

        // Hover effects
        document.querySelectorAll('a, button, .magnetic-wrap, .hover-trigger').forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursor.style.transform = 'translate(-50%, -50%) scale(0.5)';
                follower.style.width = '60px';
                follower.style.height = '60px';
                follower.style.borderColor = 'rgba(243, 37, 72, 0.8)';
            });
            el.addEventListener('mouseleave', () => {
                cursor.style.transform = 'translate(-50%, -50%) scale(1)';
                follower.style.width = '40px';
                follower.style.height = '40px';
                follower.style.borderColor = 'rgba(243, 37, 72, 0.4)';
            });
        });
    }

    // ========================================
    // CHECK GSAP
    // ========================================
    if (typeof gsap === 'undefined') {
        console.error('GSAP not loaded');
        return;
    }


    // 1. Initialize Lenis (Smooth Scrolling)
    let lenis;
    if (typeof Lenis !== 'undefined') {
        lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            direction: 'vertical',
            gestureDirection: 'vertical',
            smooth: true,
            mouseMultiplier: 1,
            smoothTouch: false,
            touchMultiplier: 2,
        });

        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
    }

    // 2. GSAP Registration
    if (typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
    }

    // Horizontal Scroll for Portfolio
    const horizontalSection = document.querySelector('.horizontal-scroll-wrapper');
    const horizontalContainer = document.querySelector('.horizontal-scroll-container');

    if (horizontalSection && horizontalContainer) {
        gsap.to(horizontalContainer, {
            x: () => -(horizontalContainer.scrollWidth - window.innerWidth),
            ease: "none",
            scrollTrigger: {
                trigger: horizontalSection,
                start: "top top",
                end: () => "+=" + horizontalContainer.scrollWidth,
                scrub: 1,
                pin: true,
                invalidateOnRefresh: true,
                anticipatePin: 1
            }
        });
    }

    // 3. Magnetic Effect (Button Movement Only)
    // Only enable on desktop/hover supported devices
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        const magnetics = document.querySelectorAll('.magnetic-wrap');
        
        magnetics.forEach((magnetic) => {
            // Ensure magnetic area exists
            if (!magnetic.querySelector('.magnetic-area')) {
                const area = document.createElement('span');
                area.classList.add('magnetic-area');
                magnetic.appendChild(area);
                // Make parent relative if not already
                if (getComputedStyle(magnetic).position === 'static') {
                    magnetic.style.position = 'relative';
                }
            }

            magnetic.addEventListener('mousemove', (e) => {
                const rect = magnetic.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                
                gsap.to(magnetic, {
                    x: x * 0.3,
                    y: y * 0.3,
                    duration: 0.3,
                    ease: "power2.out"
                });
            });

            magnetic.addEventListener('mouseleave', () => {
                gsap.to(magnetic, {
                    x: 0,
                    y: 0,
                    duration: 0.5,
                    ease: "elastic.out(1, 0.3)"
                });
            });
        });
    }

    // Scramble Text Effect
    const scrambleElements = document.querySelectorAll('.scramble-text .text-content');
    const chars = '!<>-_\\/[]{}—=+*^?#________';

    scrambleElements.forEach(element => {
        const originalText = element.dataset.text || element.innerText;
        let interval;
        
        // Find the parent anchor to attach the event listener
        const parent = element.closest('.scramble-text');
        if (!parent) return;

        parent.addEventListener('mouseenter', () => {
            let iteration = 0;
            clearInterval(interval);
            
            interval = setInterval(() => {
                element.innerText = originalText
                    .split('')
                    .map((letter, index) => {
                        if(index < iteration) {
                            return originalText[index];
                        }
                        return chars[Math.floor(Math.random() * chars.length)];
                    })
                    .join('');
                
                if(iteration >= originalText.length) { 
                    clearInterval(interval);
                }
                
                iteration += 1 / 3;
            }, 30);
        });
    });

    // Footer Reveal Logic
    function initFooterReveal() {
        const footer = document.querySelector('footer');
        const mainContent = document.getElementById('main-content');
        
        if (footer && mainContent) {
            const updateFooterHeight = () => {
                const footerHeight = footer.offsetHeight;
                mainContent.style.marginBottom = `${footerHeight}px`;
            };
            
            updateFooterHeight();
            window.addEventListener('resize', updateFooterHeight);
            
            // Update on image load as well, just in case footer content changes
            window.addEventListener('load', updateFooterHeight);
        }
    }
    initFooterReveal();

    // Text Reveal Animation (Split Text Helper)
    function splitTextToSpans(element) {
        const text = element.innerText;
        const words = text.split(' ');
        element.innerHTML = '';
        
        words.forEach(word => {
            const wordSpan = document.createElement('span');
            wordSpan.style.display = 'inline-block';
            wordSpan.style.overflow = 'hidden';
            wordSpan.style.verticalAlign = 'top';
            wordSpan.style.marginRight = '0.2em'; // Space between words
            
            const innerSpan = document.createElement('span');
            innerSpan.innerText = word;
            innerSpan.style.display = 'inline-block';
            innerSpan.style.transform = 'translateY(100%)'; // Initial state
            innerSpan.classList.add('split-word-inner');
            
            wordSpan.appendChild(innerSpan);
            element.appendChild(wordSpan);
        });
    }

    // Apply Text Reveal
    const revealTexts = document.querySelectorAll('.text-reveal');
    revealTexts.forEach(text => {
        splitTextToSpans(text);
        
        gsap.to(text.querySelectorAll('.split-word-inner'), {
            scrollTrigger: {
                trigger: text,
                start: "top 85%",
                toggleActions: "play none none reverse"
            },
            y: "0%",
            duration: 1,
            stagger: 0.05,
            ease: "power4.out"
        });
    });

    // Hover Effects for non-magnetic links

    // Hover Effects for non-magnetic links
    const hoverTargets = document.querySelectorAll('a:not(.magnetic-wrap), button:not(.magnetic-wrap), .hover-trigger');
    
    hoverTargets.forEach(target => {
        target.addEventListener('mouseenter', () => {
            document.body.classList.add('cursor-active');
        });
        
        target.addEventListener('mouseleave', () => {
            document.body.classList.remove('cursor-active');
        });
    });

    // Scroll Progress Bar
    gsap.to('#scroll-progress', {
        width: '100%',
        ease: 'none',
        scrollTrigger: {
            trigger: 'body',
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0
        }
    });

    // 4. Hero Animations Function
    function initHeroAnimations() {
        const heroTl = gsap.timeline();

        heroTl.from('.reveal-text', {
            y: "120%",
            duration: 1.8,
            ease: "power4.out",
            stagger: 0.15
        })
        .from('.fa-star', {
            scale: 0,
            rotation: -180,
            duration: 1.5,
            ease: "back.out(1.7)"
        }, "-=1.2")
        .from('.hero-bg', {
            scale: 1.2,
            opacity: 0,
            duration: 2,
            ease: "power2.out"
        }, "-=2")
        .to('.nav-item', {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: "power2.out"
        }, "-=1");
    }

    // Scroll Line Animation
    gsap.to('.scroll-line', {
        y: "100%",
        duration: 2,
        ease: "power2.inOut",
        repeat: -1
    });

    // Hero Parallax
    gsap.to('.hero-bg', {
        scrollTrigger: {
            trigger: '#home',
            start: 'top top',
            end: 'bottom top',
            scrub: true
        },
        y: "30%",
        scale: 1.1
    });

    // 5. About Section Animations
    const aboutImages = document.querySelectorAll('#about img');
    aboutImages.forEach((img, i) => {
        gsap.from(img, {
            scrollTrigger: {
                trigger: img,
                start: "top 80%",
                end: "bottom 20%",
                toggleActions: "play none none reverse"
            },
            y: 50,
            opacity: 0,
            duration: 1,
            delay: i * 0.2
        });
    });

    // Marquee Animation Control
    const marquee = document.querySelector('.animate-marquee');
    if (marquee) {
        gsap.to(marquee, {
            scrollTrigger: {
                trigger: marquee,
                start: "top bottom",
                end: "bottom top",
                scrub: 1
            },
            x: "-20%" // Additional movement on scroll
        });
    }

    // 6. Services Section Reveal
    const serviceItems = document.querySelectorAll('#services .grid');
    serviceItems.forEach((item, i) => {
        gsap.from(item.children, {
            scrollTrigger: {
                trigger: item,
                start: "top 75%",
            },
            y: 50,
            opacity: 0,
            duration: 1,
            stagger: 0.2,
            ease: "power3.out"
        });
    });

    // 7. Portfolio Parallax
    const portfolioSection = document.querySelector('#portfolio');
    if (portfolioSection) {
        const projects = document.querySelectorAll('#portfolio section');
        projects.forEach((project) => {
            const img = project.querySelector('img');
            if (img) {
                gsap.to(img, {
                    scrollTrigger: {
                        trigger: project,
                        start: "top bottom",
                        end: "bottom top",
                        scrub: true
                    },
                    y: "20%" // Parallax effect for project images
                });
            }
        });
    }

    // 8. Mobile Menu
    const menuBtn = document.getElementById('mobile-menu-btn');
    const closeBtn = document.getElementById('close-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    if (menuBtn && closeBtn && mobileMenu) {
        const menuTl = gsap.timeline({ paused: true });
        
        menuTl.to(mobileMenu, {
            x: '0%',
            duration: 0.5,
            ease: "power3.inOut"
        })
        .from(mobileMenu.querySelectorAll('a'), {
            y: 20,
            opacity: 0,
            stagger: 0.1,
            duration: 0.4
        }, "-=0.2");

        menuBtn.addEventListener('click', () => menuTl.play());
        closeBtn.addEventListener('click', () => menuTl.reverse());
    }

    // About Us Parallax (Renamed to avoid conflict)
    const aboutParallaxImages = document.querySelectorAll('#about img');
    aboutParallaxImages.forEach((img, i) => {
        gsap.to(img, {
            y: (i + 1) * 30, // Different speeds
            ease: "none",
            scrollTrigger: {
                trigger: img.closest('div'),
                start: "top bottom",
                end: "bottom top",
                scrub: true
            }
        });
    });

    // Smooth Scroll for Anchors
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                if (lenis) {
                    lenis.scrollTo(targetElement);
                } else {
                    targetElement.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });

    // 9. Graphic Elements Parallax
    gsap.utils.toArray('.wireframe-sphere, .geo-shape').forEach(el => {
        gsap.to(el, {
            y: -100,
            rotation: 15,
            scrollTrigger: {
                trigger: el.parentElement,
                start: "top bottom",
                end: "bottom top",
                scrub: 1
            }
        });
    });

    // Broken Grid Parallax
    gsap.utils.toArray('.scattered-img').forEach((img, i) => {
        gsap.to(img, {
            y: (i + 1) * -50,
            rotation: (i % 2 === 0 ? 10 : -10),
            scrollTrigger: {
                trigger: img.closest('section'),
                start: "top bottom",
                end: "bottom top",
                scrub: 1
            }
        });
    });

    // Scattered Text Parallax
    gsap.utils.toArray('.scattered-text').forEach((text, i) => {
        gsap.from(text, {
            x: (i % 2 === 0 ? -100 : 100),
            opacity: 0,
            scrollTrigger: {
                trigger: text.closest('section'),
                start: "top 80%",
                end: "bottom 20%",
                scrub: 1
            }
        });
    });

    // Fixed on Scroll Text (Portfolio)
    const fixedText = document.querySelector('.fixed-on-scroll');
    if (fixedText) {
        gsap.to(fixedText, {
            opacity: 0,
            scrollTrigger: {
                trigger: '#portfolio',
                start: "center center",
                end: "bottom center",
                scrub: true
            }
        });
    }

    // Reverse Marquee
    const marqueeReverse = document.querySelector('.animate-marquee-reverse');
    if (marqueeReverse) {
        gsap.to(marqueeReverse, {
            x: "20%", // Move opposite direction
            scrollTrigger: {
                trigger: marqueeReverse,
                start: "top bottom",
                end: "bottom top",
                scrub: 1
            }
        });
    }

    // Counter Animation (Old - Removed)
    // ...


    // --- NEW ANIMATIONS FOR "COOLER" UPDATE ---

    // 1. Process Section Reveal (New Schematic Design)
    const processSteps = document.querySelectorAll('.bg-black .group'); // Targeting the new steps
    if (processSteps.length > 0) {
        gsap.from(processSteps, {
            y: 50,
            opacity: 0,
            duration: 1,
            stagger: 0.2,
            ease: "power3.out",
            scrollTrigger: {
                trigger: processSteps[0].closest('section'),
                start: "top 70%"
            }
        });
        
        // Animate the connecting line if it exists
        const connectingLine = document.querySelector('.bg-black .hidden.md\\:block.absolute.top-12');
        if (connectingLine) {
            gsap.from(connectingLine, {
                scaleX: 0,
                transformOrigin: "left center",
                duration: 1.5,
                ease: "power4.out",
                scrollTrigger: {
                    trigger: connectingLine.closest('section'),
                    start: "top 70%"
                }
            });
        }
    }

    // 2. Intro Text Reveal
    const revealTextsScroll = document.querySelectorAll('.text-reveal-scroll');
    revealTextsScroll.forEach(text => {
        gsap.from(text, {
            y: 100,
            opacity: 0,
            duration: 1.5,
            ease: "power4.out",
            scrollTrigger: {
                trigger: text,
                start: "top 85%"
            }
        });
    });

    // 3. Service Cards Hover Effect (Tilt)
    const serviceCards = document.querySelectorAll('.service-card');
    serviceCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -5; // Max 5deg
            const rotateY = ((x - centerX) / centerX) * 5;

            gsap.to(card, {
                rotateX: rotateX,
                rotateY: rotateY,
                duration: 0.5,
                ease: "power2.out"
            });
        });

        card.addEventListener('mouseleave', () => {
            gsap.to(card, {
                rotateX: 0,
                rotateY: 0,
                duration: 0.5,
                ease: "power2.out"
            });
        });
    });
    
    // 4. Impact Numbers Count Up (Simplified & Robust)
    const impactNumbers = document.querySelectorAll('.impact-number');
    
    impactNumbers.forEach(num => {
        const target = parseInt(num.dataset.target);
        const suffix = num.dataset.suffix || '';
        
        // Ensure initial state is visible
        num.innerText = "0" + suffix;

        let proxy = { val: 0 };
        
        gsap.to(proxy, {
            val: target,
            duration: 2.5,
            ease: "power2.out",
            scrollTrigger: {
                trigger: num,
                start: "top 85%",
                once: true
            },
            onUpdate: function() {
                num.innerText = Math.floor(proxy.val) + suffix;
            }
        });
    });

});
