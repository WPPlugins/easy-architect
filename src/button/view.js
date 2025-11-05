const scrollButtons = document.querySelectorAll('.wp-block-easy-architect-button');

scrollButtons.forEach(button => {
    const enableScroll = button.dataset.enableScroll === 'true';
    const scrollBehavior = button.dataset.scrollBehavior || 'smooth';
    
    // Set up intersection observer for active state
    if (enableScroll) {
        const href = button.getAttribute('href');
        
        if (href && href !== '#' && href !== '#bottom') {
            const target = document.querySelector(href);
            
            if (target) {
                const observer = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            button.classList.add('is-active');
                        } else {
                            button.classList.remove('is-active');
                        }
                    });
                }, {
                    threshold: 0.5,
                    rootMargin: '-100px 0px'
                });
                
                observer.observe(target);
            }
        }
    }
    
    // Click handler
    if (enableScroll) {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            
            const href = button.getAttribute('href');
            
            if (href === '#' || !href) {
                window.scrollTo({
                    top: 0,
                    behavior: scrollBehavior
                });
            } else if (href === '#bottom') {
                window.scrollTo({
                    top: document.documentElement.scrollHeight,
                    behavior: scrollBehavior
                });
            } else {
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({
                        behavior: scrollBehavior,
                        block: 'start'
                    });
                }
            }
        });
    }
});