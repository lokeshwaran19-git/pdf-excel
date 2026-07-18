document.addEventListener('DOMContentLoaded', () => {
    // Navigation
    const navLinks = document.querySelectorAll('.nav-link[data-nav]');
    const sections = document.querySelectorAll('.section-view');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('data-nav');
            
            // Update nav active state
            navLinks.forEach(nl => nl.classList.remove('active'));
            link.classList.add('active');

            // Show target section
            sections.forEach(sec => {
                if(sec.id === targetId) {
                    sec.classList.add('active');
                    sec.classList.remove('d-none');
                } else {
                    sec.classList.remove('active');
                    setTimeout(() => {
                        if(!sec.classList.contains('active')) {
                            sec.classList.add('d-none');
                        }
                    }, 300); // Wait for fade out
                }
            });
        });
    });

    // Back button in converter
    document.getElementById('btn-back-dashboard').addEventListener('click', () => {
        document.querySelector('.nav-link[data-nav="dashboard"]').click();
    });

    // Theme toggle
    const themeToggle = document.getElementById('theme-toggle');
    const darkStyle = document.getElementById('dark-theme-style');
    const prefDarkMode = document.getElementById('pref-dark-mode');
    
    const toggleTheme = (isDark) => {
        if(isDark) {
            darkStyle.removeAttribute('disabled');
            themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
            if(prefDarkMode) prefDarkMode.checked = true;
            localStorage.setItem('theme', 'dark');
        } else {
            darkStyle.setAttribute('disabled', 'true');
            themeToggle.innerHTML = '<i class="fa-solid fa-moon"></i>';
            if(prefDarkMode) prefDarkMode.checked = false;
            localStorage.setItem('theme', 'light');
        }
    };

    themeToggle.addEventListener('click', () => {
        const isDark = darkStyle.hasAttribute('disabled');
        toggleTheme(isDark);
    });

    if(prefDarkMode) {
        prefDarkMode.addEventListener('change', (e) => {
            toggleTheme(e.target.checked);
        });
    }

    // Load saved theme
    const savedTheme = localStorage.getItem('theme');
    if(savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        toggleTheme(true);
    }
});
