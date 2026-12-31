/**
 * Taverna Versace - Main Script
 */

document.addEventListener('DOMContentLoaded', () => {
    caricaDatiAttivita();
    inizializzaScrollUI();
    inizializzaMenuMobile();
    inizializzaAnimazioniScroll();
    inizializzaMenuTabs();
});

async function caricaDatiAttivita() {
    try {
        const response = await fetch('dati-attivita.json');
        if (!response.ok) throw new Error('Errore di rete');
        const dati = await response.json();
        applicaDatiAttivita(dati);
    } catch (error) {
        console.warn('Fallback dati attivi:', error);
    }
}

function applicaDatiAttivita(dati) {
    document.querySelectorAll('.js-orari').forEach(el => el.textContent = dati.orari);
    document.querySelectorAll('.js-telefono').forEach(el => el.textContent = dati.telefono_whatsapp);
}

function inizializzaScrollUI() {
    const progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress-bar';
    progressBar.setAttribute('aria-hidden', 'true');
    document.body.prepend(progressBar);

    const backToTopBtn = document.createElement('button');
    backToTopBtn.className = 'back-to-top';
    backToTopBtn.innerHTML = '↑';
    backToTopBtn.setAttribute('aria-label', 'Torna a inizio pagina');
    document.body.appendChild(backToTopBtn);

    window.addEventListener('scroll', () => {
        const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        progressBar.style.width = scrolled + '%';

        if (winScroll > 400) {
            backToTopBtn.classList.add('visible');
        } else {
            backToTopBtn.classList.remove('visible');
        }
    });

    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

function inizializzaMenuMobile() {
    const toggleBtn = document.querySelector('.menu-toggle');
    const overlay = document.querySelector('.mobile-nav-overlay');
    const mobileLinks = document.querySelectorAll('.mobile-nav a');

    if (!toggleBtn || !overlay) return;

    function apriMenu() {
        toggleBtn.classList.add('active');
        toggleBtn.setAttribute('aria-expanded', 'true');
        overlay.classList.add('active');
        document.body.classList.add('no-scroll');
        const primoLink = overlay.querySelector('a');
        if (primoLink) primoLink.focus();
    }

    function chiudiMenu() {
        toggleBtn.classList.remove('active');
        toggleBtn.setAttribute('aria-expanded', 'false');
        overlay.classList.remove('active');
        document.body.classList.remove('no-scroll');
        toggleBtn.focus();
    }

    toggleBtn.addEventListener('click', () => {
        if (toggleBtn.classList.contains('active')) {
            chiudiMenu();
        } else {
            apriMenu();
        }
    });

    mobileLinks.forEach(link => {
        link.addEventListener('click', chiudiMenu);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay.classList.contains('active')) {
            chiudiMenu();
        }
    });
}

function inizializzaAnimazioniScroll() {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const elementsToAnimate = document.querySelectorAll('.card, .menu-item, .about-text, .about-visual, .section-header');
    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { root: null, rootMargin: '0px 0px -50px 0px', threshold: 0.1 });

    elementsToAnimate.forEach(el => observer.observe(el));
}

function inizializzaMenuTabs() {
    const tabButtons = document.querySelectorAll('.menu-tab-btn');
    const menuCategories = document.querySelectorAll('.menu-category');

    if (tabButtons.length === 0) return;

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetCategory = btn.getAttribute('data-category');

            tabButtons.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');

            menuCategories.forEach(cat => {
                if (cat.getAttribute('data-category') === targetCategory) {
                    cat.style.display = 'block';
                } else {
                    cat.style.display = 'none';
                }
            });
        });

        // Navigazione da tastiera tra le tab (frecce sinistra/destra)
        btn.addEventListener('keydown', (e) => {
            const tabsArray = Array.from(tabButtons);
            let index = tabsArray.indexOf(btn);

            if (e.key === 'ArrowRight') {
                index = (index + 1) % tabsArray.length;
                tabsArray[index].focus();
                tabsArray[index].click();
            } else if (e.key === 'ArrowLeft') {
                index = (index - 1 + tabsArray.length) % tabsArray.length;
                tabsArray[index].focus();
                tabsArray[index].click();
            }
        });
    });
}
