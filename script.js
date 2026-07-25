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
