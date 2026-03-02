const MAGNETIC_STRENGTH = 0.3;
const MAGNETIC_STRENGTH_NAV = 0.15;
const SPRING_DURATION = '0.4s';
const SPRING_EASING = 'cubic-bezier(0.34, 1.56, 0.64, 1)';

export function initMagnetic() {
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isTouchDevice || prefersReducedMotion) return;

    const buttons = document.querySelectorAll('.btn');
    const navLinks = document.querySelectorAll('.nav-link');
    const socialLinks = document.querySelectorAll('.footer-social a, .contact-social-link, .headliner-social-link');

    applyMagnetic(buttons, MAGNETIC_STRENGTH);
    applyMagnetic(navLinks, MAGNETIC_STRENGTH_NAV);
    applyMagnetic(socialLinks, MAGNETIC_STRENGTH);
}

function applyMagnetic(elements, strength) {
    elements.forEach(el => {
        el.style.transition = `transform ${SPRING_DURATION} ${SPRING_EASING}`;

        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            const deltaX = (e.clientX - centerX) * strength;
            const deltaY = (e.clientY - centerY) * strength;

            el.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
        });

        el.addEventListener('mouseleave', () => {
            el.style.transform = '';
        });
    });
}
