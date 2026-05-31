// script.js

// Initialize Leaflet Map
// Comment: This sets up the interactive map centered on Izamal, Yucatán (coords from reliable sources). Uses OpenStreetMap tiles for free, eco-friendly data access.
const map = L.map('map', {
    zoomControl: false, // Disable default zoom for custom scroll control
    attributionControl: false // Minimal UI for immersion
}).setView([20.93139, -89.01778], 13); // Initial view: Izamal coords, zoom level 13 for local area

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 18,
    tileSize: 256,
    zoomOffset: 0
}).addTo(map);

// Add a marker for the ranch location
// Comment: Placeholder marker; Felipe can adjust coords or add custom icon.
L.marker([20.93139, -89.01778]).addTo(map)
    .bindPopup('Nicte-Ha Ranch, Izamal, Yucatán');

// Register GSAP Plugins
gsap.registerPlugin(ScrollTrigger);

// Animate Sections on Scroll
// Comment: Each section fades in and slides up when entering viewport. Toggle actions for reverse on scroll up.
gsap.utils.toArray(".section").forEach((section, index) => {
    gsap.fromTo(section, 
        { opacity: 0, y: 50 },
        { 
            opacity: 1, 
            y: 0, 
            duration: 1,
            scrollTrigger: {
                trigger: section,
                start: "top 80%", // Trigger when top of section hits 80% of viewport
                end: "bottom 20%",
                toggleActions: "play none none reverse", // Play on enter, reverse on leave
                markers: false // Set to true for debugging
            }
        }
    );
});

// Scroll-Driven Map Animation: Simulate "Walking" by Panning and Zooming
// Comment: As user scrolls, map pans slightly south (simulating forward walk) and zooms in subtly. Progress (0-1) drives the animation for smooth parallax effect.
// Adjust multipliers for intensity; small values for subtle movement to avoid disorientation.
ScrollTrigger.create({
    trigger: "body",
    start: "top top",
    end: "bottom bottom",
    scrub: true, // Link to scroll position for fluid motion
    onUpdate: (self) => {
        const progress = self.progress;
        const startLat = 20.93139;
        const latOffset = -progress * 0.02; // Pan south by 0.02 degrees max (small for ranch scale)
        const zoom = 13 + progress * 3; // Zoom from 13 to 16 max

        map.setView([startLat + latOffset, -89.01778], zoom, { animate: false }); // No animate to prevent jitter
    }
});

// Animate SVG on Load (Subtle Opening Effect)
// Comment: GSAP animates the corn SVG paths for engagement. Paths "grow" from bottom.
gsap.from("#corn-svg path", {
    drawSVG: "0%", // Animate stroke drawing if stroked; for fill, use scale
    duration: 2,
    stagger: 0.2,
    ease: "power2.out"
});

// CTA Button Click: Smooth Scroll to First Section
// Comment: On click, scroll to philosophy section smoothly.
document.querySelector('.cta').addEventListener('click', () => {
    document.querySelector('.philosophy').scrollIntoView({ behavior: 'smooth' });
});

// Accessibility: Keyboard Navigation for Form
// Comment: Ensure form is focusable; no extra JS needed beyond HTML.

// Performance: Lazy Loading is handled by loading="lazy" on imgs.
// Comment: For production, minify CSS/JS and deploy to Netlify/Vercel. Test on mobile for responsiveness.