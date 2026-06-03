const RANCH_COORDS = [20.93139, -89.01778];
const WHATSAPP_NUMBER = '5219983374019';
const THEME_STORAGE_KEY = 'nicteha-theme';

// —— Tema claro / oscuro (persistencia localStorage) ——
function getStoredTheme() {
    try {
        return localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
    } catch {
        return 'light';
    }
}

function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.body.classList.toggle('dark-theme', isDark);
    document.documentElement.classList.toggle('dark-theme', isDark);

    document.querySelectorAll('.js-theme-toggle').forEach((btn) => {
        btn.setAttribute('aria-pressed', String(isDark));
        btn.setAttribute(
            'aria-label',
            isDark
                ? 'Activar modo claro (Milpa al amanecer)'
                : 'Activar modo oscuro (Modo Noche en el Cenote)'
        );
        const label = btn.querySelector('.theme-toggle__text');
        if (label && !label.classList.contains('visually-hidden')) {
            label.textContent = isDark ? 'Oscuro' : 'Claro';
        }
    });

    try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch { /* sin almacenamiento */ }
}

function toggleTheme() {
    applyTheme(getStoredTheme() === 'dark' ? 'light' : 'dark');
}

applyTheme(getStoredTheme());

document.querySelectorAll('.js-theme-toggle').forEach((btn) => {
    btn.addEventListener('click', toggleTheme);
});

const TAB_LABELS = {
    resumen: 'Resumen',
    marca: 'Marca',
    mercado: 'Mercado',
    operaciones: 'Operaciones',
    finanzas: 'Finanzas'
};

// —— Tabs ——
const tabButtons = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');

function switchTab(tabId) {
    tabButtons.forEach((btn) => {
        const active = btn.dataset.tab === tabId;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
    });

    tabPanels.forEach((panel) => {
        const active = panel.id === `panel-${tabId}`;
        panel.classList.toggle('is-active', active);
        panel.hidden = !active;
    });

    mobileNavList?.querySelectorAll('button').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.tab === tabId);
    });

    closeMobileNav();

    if (tabId === 'operaciones' && window.miniMap) {
        setTimeout(() => window.miniMap.invalidateSize(), 150);
    }
}

tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

// Mobile nav (clone tab buttons)
const mobileNavList = document.querySelector('.mobile-nav__list');
const menuToggle = document.getElementById('menu-toggle');
const menuClose = document.getElementById('menu-close');
const mobileNav = document.getElementById('mobile-nav');
const navBackdrop = document.getElementById('nav-backdrop');

if (mobileNavList) {
    Object.entries(TAB_LABELS).forEach(([id, label]) => {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = label;
        btn.dataset.tab = id;
        if (id === 'resumen') btn.classList.add('is-active');
        btn.addEventListener('click', () => {
            switchTab(id);
            document.querySelector('.tab-nav')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        li.appendChild(btn);
        mobileNavList.appendChild(li);
    });
}

function openMobileNav() {
    mobileNav.hidden = false;
    navBackdrop.hidden = false;
    requestAnimationFrame(() => {
        mobileNav.classList.add('is-open');
        navBackdrop.classList.add('is-visible');
    });
    menuToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
}

function closeMobileNav() {
    mobileNav.classList.remove('is-open');
    navBackdrop.classList.remove('is-visible');
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    setTimeout(() => {
        if (!mobileNav.classList.contains('is-open')) {
            mobileNav.hidden = true;
            navBackdrop.hidden = true;
        }
    }, 350);
}

menuToggle?.addEventListener('click', openMobileNav);
menuClose?.addEventListener('click', closeMobileNav);
navBackdrop?.addEventListener('click', closeMobileNav);

// —— Header: extendido en superficie (scrollY === 0) → minimizado al bajar ——
const siteHeader = document.getElementById('site-header');
const headerShell = document.getElementById('site-header-shell');
const heroBanner = document.getElementById('hero-banner');

function isAtSurface() {
    return window.scrollY <= 0;
}

function syncHeaderOffset() {
    if (!siteHeader) return;
    const height = siteHeader.offsetHeight;
    document.documentElement.style.setProperty('--header-offset', `${height}px`);
    if (headerShell) {
        headerShell.style.height = `${height}px`;
    }
}

function updateHeaderState() {
    if (!siteHeader) return;

    const minimized = !isAtSurface();
    siteHeader.classList.toggle('header--minimized', minimized);
    syncHeaderOffset();
}

let headerTicking = false;

function onHeaderScroll() {
    if (headerTicking) return;
    headerTicking = true;
    requestAnimationFrame(() => {
        updateHeaderState();
        headerTicking = false;
    });
}

if (siteHeader) {
    window.addEventListener('scroll', onHeaderScroll, { passive: true });
    window.addEventListener('resize', updateHeaderState);
    updateHeaderState();

    if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(syncHeaderOffset).observe(siteHeader);
    }
}

if (typeof gsap !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    if (heroBanner) {
        gsap.from('.hero-banner', {
            opacity: 0,
            y: 24,
            duration: 0.8,
            ease: 'power2.out'
        });
    }

    if (siteHeader) {
        gsap.from('.site-header__brand', {
            opacity: 0,
            x: -12,
            duration: 0.6,
            delay: 0.1
        });
    }
}

// —— Mini map (Operaciones) ——
const mapEl = document.getElementById('map-mini');
if (mapEl && typeof L !== 'undefined') {
    window.miniMap = L.map(mapEl, {
        zoomControl: true,
        attributionControl: false,
        scrollWheelZoom: false
    }).setView(RANCH_COORDS, 14);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18
    }).addTo(window.miniMap);

    L.marker(RANCH_COORDS).addTo(window.miniMap).bindPopup('<b>Nicte-Ha</b><br>Izamal, Yucatán');
}

// —— Visit simulator ——
const visitorsRange = document.getElementById('visitors-range');
const visitorsOutput = document.getElementById('visitors-output');
const ticketInput = document.getElementById('ticket-input');
const simResult = document.getElementById('sim-result');

function updateSimulator() {
    if (!visitorsRange || !simResult) return;
    const people = Number(visitorsRange.value);
    const ticket = Number(ticketInput?.value) || 650;
    if (visitorsOutput) visitorsOutput.textContent = people;
    const total = people * ticket;
    simResult.textContent = `$${total.toLocaleString('es-MX')}`;
}

visitorsRange?.addEventListener('input', updateSimulator);
ticketInput?.addEventListener('input', updateSimulator);
updateSimulator();

// —— WhatsApp form ——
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

    window.open(
        `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`,
        '_blank',
        'noopener,noreferrer'
    );
});

// Brand link scroll to top
document.querySelector('.site-header__brand')?.addEventListener('click', (e) => {
    e.preventDefault();
    switchTab('resumen');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.addEventListener(
        'scrollend',
        () => updateHeaderState(),
        { once: true }
    );
    setTimeout(updateHeaderState, 400);
});
