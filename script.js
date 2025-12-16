const hamburger = document.querySelector(".hamburger");
const navMenu = document.querySelector(".nav-menu");

hamburger.addEventListener("click", () => {
    hamburger.classList.toggle("active");
    navMenu.classList.toggle("active");
});

document.querySelectorAll(".nav-link").forEach(n => n.addEventListener("click", () => {
    hamburger.classList.remove("active");
    navMenu.classList.remove("active");
}));

// Fungsi umum untuk animasi saat scroll
const animateOnScroll = (selector) => {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1
    });

    const elementsToAnimate = document.querySelectorAll(selector);
    elementsToAnimate.forEach((element, index) => {
        element.style.transitionDelay = `${index * 100}ms`;
        observer.observe(element);
    });
};

// Terapkan animasi pada kartu produk dan kartu harga
animateOnScroll('.project-card');
animateOnScroll('.pricing-card');
animateOnScroll('#about h2');
animateOnScroll('#products h2'); /* Animate Products title */
animateOnScroll('#pricing h2'); /* Animate Pricing title */
animateOnScroll('#contact h2'); /* Animate Contact title */

// Fungsi umum untuk animasi teks per huruf
const typeAnimateByChar = (elementId, text, charDelay, initialDelay = 0) => {
    const element = document.getElementById(elementId);
    if (!element) return;

    element.textContent = ''; // Kosongkan elemen

    text.split('').forEach((char, index) => {
        const charSpan = document.createElement('span');
        charSpan.className = 'char';
        charSpan.textContent = (char === ' ') ? '\u00A0' : char;
        charSpan.style.animationDelay = `${initialDelay + (index * charDelay)}ms`;
        element.appendChild(charSpan);
    });
};

// Fungsi untuk animasi ketik klasik (huruf per huruf)
const classicTypewriter = (elementId, text, speed, initialDelay = 0) => {
    const element = document.getElementById(elementId);
    if (!element) return;
    element.textContent = '';

    let i = 0;
    const type = () => {
        if (i < text.length) {
            element.textContent += text.charAt(i);
            i++;
            setTimeout(type, speed);
        }
    };
    setTimeout(type, initialDelay);
};

// Jalankan animasi saat halaman dimuat
document.addEventListener('DOMContentLoaded', () => {
    const line1Text = "SAMBEL PECEL";
    const line2Text = "AG JOYO";
    const subtitleText = "Menyediakan produk terbaik untuk kebutuhan Anda.";
    const charDelay = 100;

    // Line 1: SAMBEL PECEL
    // Note: Ensure typing-line-1 exists in HTML
    typeAnimateByChar('typing-line-1', line1Text, charDelay);

    // Line 2: AG JOYO (Starts after Line 1 finishes)
    const line1Duration = line1Text.length * charDelay;
    typeAnimateByChar('typing-line-2', line2Text, charDelay, line1Duration);

    // Subtitle (Starts after Line 2 finishes)
    const totalTitleDuration = line1Duration + (line2Text.length * charDelay);
    classicTypewriter('typing-subtitle', subtitleText, 50, totalTitleDuration);
    // --- INFINITE SNAP CAROUSEL LOGIC ---
    const sliderContainer = document.querySelector('.slider-container');
    const sliderTrack = document.querySelector('.slider-track');

    if (sliderContainer && sliderTrack) {
        let isDragging = false;
        let startPos = 0;
        let currentTranslate = 0;
        let prevTranslate = 0;
        let animationID;
        let currentIndex = 0;
        const autoSlideIntervalTime = 3000; // 3 seconds per slide
        let autoSlideTimer;

        // Clone Items Logic
        // Calculate dimensions dynamically
        let cardWidth, gap, itemFullWidth;

        const updateMetrics = () => {
            const card = sliderTrack.children[0];
            if (!card) return;

            const style = window.getComputedStyle(sliderTrack);
            // Read gap from CSS (handles rem/px/em)
            // Read gap from CSS (handles rem/px/em)
            const gapVal = parseFloat(style.gap || style.columnGap) || 0;
            const cardVal = card.offsetWidth;

            cardWidth = cardVal;
            gap = gapVal;
            itemFullWidth = cardVal + gapVal;
        };

        // Initial setup
        updateMetrics();

        const originalCards = Array.from(sliderTrack.children);
        const totalOriginal = originalCards.length;

        // DOTS Implementation
        const paginationContainer = document.querySelector('.slider-pagination');

        const createDots = () => {
            paginationContainer.innerHTML = '';
            for (let i = 0; i < totalOriginal; i++) {
                const dot = document.createElement('div');
                dot.classList.add('dot');
                if (i === 0) dot.classList.add('active'); // Default first

                // Dot Click Event
                dot.addEventListener('click', () => {
                    stopAutoPlay();
                    // Jump to specific item in the MIDDLE set (to maintain infinite logic safety)
                    // Middle set start at index = totalOriginal
                    const targetIndex = totalOriginal + i;

                    currentIndex = targetIndex;
                    updatePosition(true); // Smooth scroll to it
                    startAutoPlay();
                });

                paginationContainer.appendChild(dot);
            }
        };

        createDots();

        const updateActiveDot = () => {
            // Map large infinite index back to 0-(totalOriginal-1)
            const effectiveIndex = currentIndex % totalOriginal;
            const dots = document.querySelectorAll('.dot');

            dots.forEach((dot, index) => {
                dot.classList.remove('active');
                // Fix: currentIndex can be negative in theory but our logic prevents it?
                // Modulo in JS for negative numbers can be tricky, but here we stay positive usually.
                if (index === effectiveIndex) {
                    dot.classList.add('active');
                }
            });
        };

        // TRIPLE CLONE strategy for safer infinite loop
        originalCards.forEach(card => {
            const clone = card.cloneNode(true);
            sliderTrack.appendChild(clone); // Append to end
        });
        originalCards.forEach(card => {
            const clone = card.cloneNode(true);
            sliderTrack.appendChild(clone);
        });

        const allCards = Array.from(sliderTrack.children);
        const totalCards = allCards.length;

        // Set initial position to the middle set (index = totalOriginal)
        currentIndex = totalOriginal;
        updateActiveDot(); // Sync initial dot

        // Center alignment calculation
        // Viewport center - Item center
        const startCentralizeOffset = () => {
            const containerWidth = sliderContainer.offsetWidth;
            return (containerWidth - cardWidth) / 2;
        };

        const updatePosition = (useTransition = true) => {
            const offset = startCentralizeOffset();
            currentTranslate = -(currentIndex * itemFullWidth) + offset;
            prevTranslate = currentTranslate;

            if (useTransition) {
                sliderTrack.style.transition = 'transform 0.8s cubic-bezier(0.25, 1, 0.5, 1)';
            } else {
                sliderTrack.style.transition = 'none';
            }

            sliderTrack.style.transform = `translateX(${currentTranslate}px)`;

            updateActiveCard();
            updateActiveDot();
        };

        const updateActiveCard = () => {
            allCards.forEach((card, index) => {
                card.classList.remove('active');
                if (index === currentIndex) {
                    card.classList.add('active');
                }
            });
        };

        // Initial setup
        updatePosition(false);

        // Auto Play
        const startAutoPlay = () => {
            clearInterval(autoSlideTimer);
            autoSlideTimer = setInterval(() => {
                moveSlide(1);
            }, autoSlideIntervalTime);
        };

        const stopAutoPlay = () => {
            clearInterval(autoSlideTimer);
        };

        const moveSlide = (direction) => {
            currentIndex += direction;
            updatePosition(true);
        }; // checkBoundary moved to transitionend listener in setup

        // Infinite Loop Boundary Check
        sliderTrack.addEventListener('transitionend', (e) => {
            // Strict check: only listen to the track's own transition, not children (bubbles)
            if (e.target !== sliderTrack) return;
            if (e.propertyName !== 'transform') return;

            // If we moved into the last cloning set (Set 3), jump back to Middle Set (Set 2)
            if (currentIndex >= totalOriginal * 2) {
                currentIndex = currentIndex - totalOriginal; // Correct relative adjustment
                updatePosition(false); // Instant jump (invisible)
            }
            // If we moved into the first cloning set (Set 1), jump forward to Middle Set (Set 2)
            else if (currentIndex < totalOriginal) {
                currentIndex = currentIndex + totalOriginal; // Correct relative adjustment
                updatePosition(false); // Instant jump (invisible)
            }
        });

        // Fix duplicate check logic above 
        // Correct logic:
        // We listen to transition end.
        // If index >= totalOriginal * 2.  (e.g. 8). Map to 4. (8-4=4)
        // If index < totalOriginal. (e.g. 3). Map to 7. (3+4=7)

        const checkBoundary = () => {
            // moved to event listener
        };

        startAutoPlay();

        // Drag Events
        sliderContainer.addEventListener('mousedown', touchStart);
        sliderContainer.addEventListener('touchstart', touchStart);

        sliderContainer.addEventListener('mouseup', touchEnd);
        sliderContainer.addEventListener('mouseleave', () => {
            if (isDragging) touchEnd();
        });
        sliderContainer.addEventListener('touchend', touchEnd);

        sliderContainer.addEventListener('mousemove', touchMove);
        sliderContainer.addEventListener('touchmove', touchMove);

        function touchStart(index) {
            isDragging = true;
            stopAutoPlay();
            if (index.type.includes('mouse')) {
                startPos = index.pageX;
            } else {
                startPos = index.touches[0].clientX;
            }

            // Cursor style
            sliderContainer.style.cursor = 'grabbing';
            sliderTrack.style.transition = 'none'; // Instant follow
        }

        function touchMove(index) {
            if (isDragging) {
                let currentPosition;
                if (index.type.includes('mouse')) {
                    currentPosition = index.pageX;
                } else {
                    currentPosition = index.touches[0].clientX;
                }

                const currentMove = currentPosition - startPos;
                const offset = startCentralizeOffset();

                // Real-time drag visual using transform
                // We base it on existing currentIndex position + delta
                const baseTranslate = -(currentIndex * itemFullWidth) + offset;
                currentTranslate = baseTranslate + currentMove;

                sliderTrack.style.transform = `translateX(${currentTranslate}px)`;
            }
        }

        function touchEnd() {
            isDragging = false;
            sliderContainer.style.cursor = 'grab';

            // Calculate moved distance from visual center
            const offset = startCentralizeOffset();
            const baseTranslate = -(currentIndex * itemFullWidth) + offset;
            const movedBy = currentTranslate - baseTranslate;

            // Threshold to change slide (e.g. 50px)
            if (movedBy < -50) {
                moveSlide(1);
            } else if (movedBy > 50) {
                moveSlide(-1);
            } else {
                moveSlide(0); // Snap back to current
            }

            startAutoPlay();
        }

        // Handle Resize to re-center
        window.addEventListener('resize', () => {
            updateMetrics();
            updatePosition(false);
        });
    }
});