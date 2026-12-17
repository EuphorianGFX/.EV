/*
    Tooplate 2159 Mochi Space
    Adapted for E.V Bookkeeping Services
*/

function setupPhone(phone) {
    const clock = phone.querySelector('time');
    const toggle = phone.querySelector('#clockToggle');
    const greeting = phone.querySelector('#phoneGreeting');
    const buttons = phone.querySelectorAll('[aria-controls]');
    const panels = phone.querySelectorAll('.phone-panel');
    let hour12 = true;

    function updateClock() {
        const now = new Date();
        const hour = now.getHours();
        clock.textContent = now.toLocaleTimeString('en-GB', {
            hour: '2-digit', minute: '2-digit', hour12
        });
        clock.dateTime = now.toISOString();
        greeting.textContent = hour < 12 ? 'Good morning!' : hour < 18 ? 'Good afternoon!' : 'Good evening!';
    }

    toggle.addEventListener('click', () => {
        hour12 = !hour12;
        toggle.textContent = hour12 ? '24h' : '12h';
        toggle.title = hour12 ? 'Switch to 24-hour time' : 'Switch to 12-hour time';
        updateClock();
    });
    updateClock();
    // Update on minute boundaries, including after a suspended tab wakes up.
    function scheduleClock() {
        setTimeout(() => {
            updateClock();
            scheduleClock();
        }, 60000 - Date.now() % 60000);
    }
    scheduleClock();

    for (const button of buttons) {
        button.addEventListener('click', () => {
            for (const item of buttons) item.setAttribute('aria-pressed', item === button);
            for (const panel of panels) panel.hidden = panel.id !== button.getAttribute('aria-controls');
        });
    }

    const tasks = phone.querySelectorAll('input[type="checkbox"]');
    function showProgress() {
        const completed = [...tasks].filter(task => task.checked).length;
        phone.querySelector('output').textContent = completed + ' of ' + tasks.length + ' complete';
    }
    for (const task of tasks) task.addEventListener('change', showProgress);
    showProgress();
}

function setupNavigation() {
    const navbar = document.getElementById('navbar');
    const menu = document.getElementById('mobileMenu');
    const toggle = document.getElementById('mobileMenuBtn');
    const overlay = document.getElementById('mobileOverlay');
    const links = document.querySelectorAll('.nav-links a, .mobile-menu-links a');
    const sections = document.querySelectorAll('section[id]');

    function setOpen(open) {
        for (const element of [menu, toggle, overlay]) element.classList.toggle('active', open);
        toggle.setAttribute('aria-expanded', open);
        menu.inert = !open;
        document.body.style.overflow = open ? 'hidden' : '';
    }

    toggle.addEventListener('click', () => setOpen(menu.inert));
    overlay.addEventListener('click', () => setOpen(false));
    menu.addEventListener('click', event => {
        if (event.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !menu.inert) {
            setOpen(false);
            toggle.focus();
        }
    });
    window.matchMedia('(max-width: 992px)').addEventListener('change', () => setOpen(false));

    function updateNavigation() {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
        const current = [...sections].find(section => {
            const rect = section.getBoundingClientRect();
            return rect.top <= 160 && rect.bottom > 160;
        });
        for (const link of links) link.classList.toggle('active', link.hash === '#' + current?.id);
    }
    window.addEventListener('scroll', updateNavigation, { passive: true });
    updateNavigation();
}

setupPhone(document.querySelector('.phone-mockup'));
setupNavigation();

const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('active');
        observer.unobserve(entry.target);
    }
});
document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
