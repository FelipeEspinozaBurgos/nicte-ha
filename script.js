const RANCH_COORDS = [20.93139, -89.01778];
const WHATSAPP_NUMBER = '5219983374019';

const map = L.map('map', { zoomControl: false, attributionControl: false })
    .setView(RANCH_COORDS, 13);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18
}).addTo(map);

L.marker(RANCH_COORDS).addTo(map)
    .bindPopup('<b>Nicte-Ha Ranch</b><br>Izamal, Yucatán');

window.addEventListener('load', () => map.invalidateSize());
window.addEventListener('resize', () => map.invalidateSize());

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!prefersReducedMotion && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    gsap.utils.toArray('.section:not(.hero)').forEach((section) => {
        gsap.fromTo(
            section,
            { opacity: 0, y: 48 },
            {
                opacity: 1,
                y: 0,
                duration: 1,
                scrollTrigger: {
                    trigger: section,
                    start: 'top 80%',
                    toggleActions: 'play none none reverse'
                }
            }
        );
    });

    ScrollTrigger.create({
        trigger: 'body',
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
            const progress = self.progress;
            const lat = RANCH_COORDS[0] - progress * 0.018;
            const zoom = 13 + progress * 2.5;
            map.setView([lat, RANCH_COORDS[1]], zoom, { animate: false });
        }
    });

    gsap.from('#corn-svg path, #corn-svg circle', {
        scale: 0.6,
        opacity: 0,
        duration: 2,
        stagger: 0.15,
        ease: 'power2.out'
    });
} else {
    document.querySelectorAll('.section:not(.hero)').forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
    });
}

document.querySelector('.cta')?.addEventListener('click', () => {
    document.querySelector('.philosophy')?.scrollIntoView({ behavior: 'smooth' });
});

document.getElementById('contact-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();

    const text = [
        'Hola Nicte-Ha, me gustaría reservar una visita.',
        '',
        `Nombre: ${name}`,
        `Email: ${email}`,
        '',
        message
    ].join('\n');

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
});
