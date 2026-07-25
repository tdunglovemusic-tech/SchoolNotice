const activeNavLink = document.querySelector('.nav-links a[aria-current="page"]');

if (activeNavLink) {
    let tooltipTimer;

    activeNavLink.addEventListener('click', (event) => {
        event.preventDefault();
        activeNavLink.classList.add('show-tooltip');

        clearTimeout(tooltipTimer);
        tooltipTimer = setTimeout(() => {
            activeNavLink.classList.remove('show-tooltip');
        }, 2500);
    });
}

const heroAction = document.querySelector('.hero-action');
const filterSection = document.querySelector('#filters');

if (heroAction && filterSection) {
    heroAction.addEventListener('click', (event) => {
        event.preventDefault();
        filterSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
}

const customSelects = document.querySelectorAll('.custom-select');

const closeSelect = (select) => {
    select.classList.remove('is-open');
    select.querySelector('.select-trigger').setAttribute('aria-expanded', 'false');
};

customSelects.forEach((select) => {
    const trigger = select.querySelector('.select-trigger');
    const options = select.querySelectorAll('[role="option"]');

    trigger.addEventListener('click', () => {
        const willOpen = !select.classList.contains('is-open');
        customSelects.forEach(closeSelect);
        select.classList.toggle('is-open', willOpen);
        trigger.setAttribute('aria-expanded', String(willOpen));
    });

    options.forEach((option) => {
        option.addEventListener('click', () => {
            trigger.querySelector('span').textContent = option.dataset.value;
            closeSelect(select);
        });
    });
});

document.addEventListener('click', (event) => {
    if (!event.target.closest('.custom-select')) {
        customSelects.forEach(closeSelect);
    }
});

const revealItems = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });

    revealItems.forEach((item) => revealObserver.observe(item));
} else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
}
