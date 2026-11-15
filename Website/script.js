/**
 * BunkSafe Interactive Scripts
 * Lightweight, zero-dependency vanilla JavaScript
 * Handles Mobile Nav, Liquid Glass Safe Bunk Simulator, Carousel & FAQ Accordion
 */

document.addEventListener('DOMContentLoaded', () => {
    // -------------------------------------------------------------
    // 1. Mobile Navigation Toggle
    // -------------------------------------------------------------
    const mobileToggle = document.getElementById('mobileToggle');
    const mobileMenu = document.getElementById('mobileMenu');

    if (mobileToggle && mobileMenu) {
        mobileToggle.addEventListener('click', () => {
            const isExpanded = mobileToggle.getAttribute('aria-expanded') === 'true';
            mobileToggle.setAttribute('aria-expanded', !isExpanded);
            mobileMenu.classList.toggle('active');
        });

        // Close on clicking any link inside mobile menu
        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.remove('active');
                mobileToggle.setAttribute('aria-expanded', 'false');
            });
        });

        // Close on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && mobileMenu.classList.contains('active')) {
                mobileMenu.classList.remove('active');
                mobileToggle.setAttribute('aria-expanded', 'false');
            }
        });
    }

    // -------------------------------------------------------------
    // 2. Interactive Safe Bunks Simulator
    // -------------------------------------------------------------
    const sliderAttended = document.getElementById('simAttended');
    const sliderTotal = document.getElementById('simTotal');
    const labelAttended = document.getElementById('simAttendedVal');
    const labelTotal = document.getElementById('simTotalVal');
    const displayPct = document.getElementById('simPct');
    const displayBunksTitle = document.getElementById('simBunksTitle');
    const displayBunksDesc = document.getElementById('simBunksDesc');
    const displayStatusBadge = document.getElementById('simStatusBadge');
    const displayStatusText = document.getElementById('simStatusText');
    const thresholdBtns = document.querySelectorAll('.sim-threshold-btn');

    let currentThreshold = 75; // default 75%

    function calculateSafeBunks() {
        if (!sliderAttended || !sliderTotal) return;

        let attended = parseInt(sliderAttended.value, 10);
        let total = parseInt(sliderTotal.value, 10);

        // Ensure attended cannot exceed total
        if (attended > total) {
            attended = total;
            sliderAttended.value = attended;
        }

        // Update control labels
        if (labelAttended) labelAttended.textContent = attended;
        if (labelTotal) labelTotal.textContent = total;

        const currentPct = total > 0 ? (attended / total) * 100 : 0;
        if (displayPct) displayPct.textContent = `${currentPct.toFixed(1)}%`;

        const targetFraction = currentThreshold / 100;

        if (currentPct >= currentThreshold) {
            // Buffer available: can skip lectures
            // Formula: (attended) / (total + x) >= targetFraction => x <= (attended - targetFraction * total) / targetFraction
            const safeBunks = Math.floor((attended - targetFraction * total) / targetFraction);
            
            if (displayBunksTitle) {
                displayBunksTitle.textContent = safeBunks > 0 
                    ? `${safeBunks} ${safeBunks === 1 ? 'Bunk' : 'Bunks'} Safe to Take` 
                    : `On the Edge (0 Bunks)`;
            }
            if (displayBunksDesc) {
                displayBunksDesc.textContent = safeBunks > 0
                    ? `You can safely miss up to ${safeBunks} upcoming classes while maintaining ≥ ${currentThreshold}% attendance.`
                    : `Your attendance is right at your ${currentThreshold}% cutoff. Attend your next class to build a buffer.`;
            }

            if (displayStatusBadge) {
                displayStatusBadge.className = 'showcase-status-badge';
            }
            if (displayStatusText) {
                displayStatusText.textContent = 'Safe & Buffer Active';
            }
        } else {
            // Deficit: must attend lectures consecutively to recover
            // Formula: (attended + y) / (total + y) >= targetFraction => y * (1 - targetFraction) >= targetFraction * total - attended
            const neededToAttend = Math.ceil((targetFraction * total - attended) / (1 - targetFraction));

            if (displayBunksTitle) {
                displayBunksTitle.textContent = `Attend Next ${neededToAttend} ${neededToAttend === 1 ? 'Class' : 'Classes'}`;
            }
            if (displayBunksDesc) {
                displayBunksDesc.textContent = `You are below your ${currentThreshold}% requirement. Attend ${neededToAttend} consecutive lectures to recover safe standing.`;
            }

            if (displayStatusBadge) {
                displayStatusBadge.className = 'showcase-status-badge warning';
            }
            if (displayStatusText) {
                displayStatusText.textContent = `Below Target (${currentThreshold}%)`;
            }
        }
    }

    if (sliderAttended && sliderTotal) {
        sliderAttended.addEventListener('input', () => {
            // If attended moves higher than total, also increase total
            if (parseInt(sliderAttended.value, 10) > parseInt(sliderTotal.value, 10)) {
                sliderTotal.value = sliderAttended.value;
            }
            calculateSafeBunks();
        });

        sliderTotal.addEventListener('input', () => {
            // If total drops below attended, cap attended
            if (parseInt(sliderTotal.value, 10) < parseInt(sliderAttended.value, 10)) {
                sliderAttended.value = sliderTotal.value;
            }
            calculateSafeBunks();
        });

        thresholdBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                thresholdBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentThreshold = parseInt(btn.getAttribute('data-threshold'), 10) || 75;
                calculateSafeBunks();
            });
        });

        // Initial run
        calculateSafeBunks();
    }

    // -------------------------------------------------------------
    // 3. Screenshots Carousel
    // -------------------------------------------------------------
    const carouselTrack = document.querySelector('.carousel-track');
    const carouselSlides = document.querySelectorAll('.carousel-slide');
    const prevBtn = document.querySelector('.carousel-btn.prev');
    const nextBtn = document.querySelector('.carousel-btn.next');
    const dotsContainer = document.querySelector('.carousel-dots');

    if (carouselTrack && carouselSlides.length > 0) {
        let currentIndex = 0;
        const totalSlides = carouselSlides.length;

        // Determine slides visible based on viewport
        function getSlidesVisible() {
            if (window.innerWidth < 768) return 1;
            if (window.innerWidth < 992) return 2;
            return 3;
        }

        function maxIndex() {
            return Math.max(0, totalSlides - getSlidesVisible());
        }

        // Generate dots
        function updateDots() {
            if (!dotsContainer) return;
            dotsContainer.innerHTML = '';
            const count = maxIndex() + 1;
            for (let i = 0; i < count; i++) {
                const dot = document.createElement('div');
                dot.classList.add('carousel-dot');
                if (i === currentIndex) dot.classList.add('active');
                dot.addEventListener('click', () => {
                    currentIndex = i;
                    updateCarousel();
                });
                dotsContainer.appendChild(dot);
            }
        }

        function updateCarousel() {
            const visible = getSlidesVisible();
            const slideWidth = carouselSlides[0].offsetWidth;
            const gap = 24;
            const offset = currentIndex * (slideWidth + gap);
            carouselTrack.style.transform = `translateX(-${offset}px)`;

            if (dotsContainer) {
                const dots = dotsContainer.querySelectorAll('.carousel-dot');
                dots.forEach((dot, idx) => {
                    dot.classList.toggle('active', idx === currentIndex);
                });
            }
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                if (currentIndex < maxIndex()) {
                    currentIndex++;
                } else {
                    currentIndex = 0;
                }
                updateCarousel();
            });
        }

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (currentIndex > 0) {
                    currentIndex--;
                } else {
                    currentIndex = maxIndex();
                }
                updateCarousel();
            });
        }

        window.addEventListener('resize', () => {
            if (currentIndex > maxIndex()) {
                currentIndex = maxIndex();
            }
            updateDots();
            updateCarousel();
        });

        updateDots();
        updateCarousel();
    }

    // -------------------------------------------------------------
    // 4. FAQ Accordion
    // -------------------------------------------------------------
    const accordionItems = document.querySelectorAll('.faq-accordion-item');
    accordionItems.forEach(item => {
        const questionBtn = item.querySelector('.faq-question-btn');
        if (questionBtn) {
            questionBtn.addEventListener('click', () => {
                const isOpen = item.classList.contains('open');

                // Close other items
                accordionItems.forEach(otherItem => {
                    if (otherItem !== item) {
                        otherItem.classList.remove('open');
                        const otherBtn = otherItem.querySelector('.faq-question-btn');
                        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
                    }
                });

                item.classList.toggle('open', !isOpen);
                questionBtn.setAttribute('aria-expanded', !isOpen);
            });
        }
    });

    // -------------------------------------------------------------
    // 5. Smooth Scroll with Sticky Header Offset
    // -------------------------------------------------------------
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId && targetId !== '#') {
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    e.preventDefault();
                    const headerOffset = 80;
                    const elementPosition = targetElement.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                    window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });
});
