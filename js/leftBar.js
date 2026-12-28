function createLeftBar(sections) {
    const aside = document.createElement('aside');
    aside.className = 'left-bar';

    const title = document.createElement('h2');
    title.className = 'left-title';
    title.textContent = 'Scroll to';
    aside.appendChild(title);

    const NAV_HEIGHT = 80;


    // if sections are provided, use them; otherwise, generate from content titles
    const sectionList = sections ?? [
        'Overview',
        ...Array.from(document.querySelectorAll('.content-title')).map(el => el.textContent.trim())
    ];

    const btnRow = document.createElement('div');
    btnRow.className = 'left-btn-row';

    sectionList.forEach(section => {
        const button = document.createElement('button');
        button.className = 'left-btn';
        button.textContent = section;

        button.addEventListener('click', () => {
            if (section === 'Overview') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                return;
            }
            const headings = document.querySelectorAll('h1');
            for (const h of headings) {
                if (h.textContent.trim() === section) {
                    const top = h.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT;
                    window.scrollTo({ top, behavior: 'smooth' });
                    return;
                }
            }
        });

        btnRow.appendChild(button);
    });

    aside.appendChild(btnRow);

    if (document.body.classList.contains('work-page')) {
        aside.classList.add('left-bar-progress');
        const buttons = Array.from(btnRow.children);
        let framePending = false;

        const updateProgress = () => {
            framePending = false;
            if (!aside.isConnected) return;

            const headings = Array.from(document.querySelectorAll('.content-title'));
            let activeIndex = 0;
            buttons.forEach((button, index) => {
                const heading = headings.find(el => el.textContent.trim() === button.textContent);
                if (heading && heading.getBoundingClientRect().top <= NAV_HEIGHT + 1) {
                    activeIndex = index;
                }
            });

            // At the end of the document, even a short final section is reached.
            if (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
                activeIndex = buttons.length - 1;
            }

            buttons.forEach((button, index) => {
                if (index === activeIndex) button.setAttribute('aria-current', 'location');
                else button.removeAttribute('aria-current');
            });

            const activeButton = buttons[activeIndex];
            if (!activeButton) return;
            const barRect = aside.getBoundingClientRect();
            const buttonRect = activeButton.getBoundingClientRect();
            const dotTop = Math.max(4, Math.min(barRect.height - 4,
                buttonRect.top + buttonRect.height / 2 - barRect.top));
            aside.style.setProperty('--reading-position', `${dotTop}px`);
        };

        const scheduleUpdate = () => {
            if (framePending) return;
            framePending = true;
            requestAnimationFrame(updateProgress);
        };

        window.addEventListener('scroll', scheduleUpdate, { passive: true });
        window.addEventListener('resize', scheduleUpdate);
        window.addEventListener('load', scheduleUpdate);
        btnRow.addEventListener('scroll', scheduleUpdate, { passive: true });
        const observer = new ResizeObserver(scheduleUpdate);
        observer.observe(aside);
        const content = document.querySelector('.works-content');
        if (content) observer.observe(content);
        document.fonts.ready.then(scheduleUpdate);
        scheduleUpdate();
    }

    return aside;
}
