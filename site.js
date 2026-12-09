document.addEventListener('DOMContentLoaded', () => {
    const header = document.getElementById('header');
    if (header) {
        window.addEventListener('scroll', () => {
            header.classList.toggle('scrolled', window.scrollY > 40);
        }, { passive: true });
    }

    const menuBtn = document.getElementById('menuBtn');
    const navLinks = document.getElementById('navLinks');
    if (menuBtn && navLinks) {
        menuBtn.addEventListener('click', () => {
            const isOpen = navLinks.classList.toggle('active');
            menuBtn.textContent = isOpen ? '✕' : '☰';
            menuBtn.setAttribute('aria-expanded', String(isOpen));
        });
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                menuBtn.textContent = '☰';
                menuBtn.setAttribute('aria-expanded', 'false');
            });
        });
    }

    // Contact form (shared on yhteystiedot.html with exact Google Apps Script endpoint)
    const form = document.getElementById('tarjousForm');
    const submitBtn = document.getElementById('submitBtn');
    const formMessage = document.getElementById('formMessage');
    const scriptURL = "https://script.google.com/macros/s/AKfycbzeb7AcPm7qXnPz8fjsyCoYfEno8RSYnxeXb5RJVDa2MJyIzONar7567t7dml7canHV/exec";

    if (form && submitBtn && formMessage) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            submitBtn.textContent = 'Lähetetään...';
            submitBtn.disabled = true;
            formMessage.style.display = 'none';

            const formData = {
                nimi: document.getElementById('form-nimi').value,
                yritys: document.getElementById('form-yritys').value,
                sahkoposti: document.getElementById('form-sahkoposti').value,
                puhelin: document.getElementById('form-puhelin').value,
                toimiala: document.getElementById('form-toimiala').value,
                sivutyyppi: document.getElementById('form-sivutyyppi').value,
                viesti: document.getElementById('form-viesti').value
            };

            fetch(scriptURL, {
                method: 'POST',
                body: JSON.stringify(formData),
                headers: { 'Content-Type': 'text/plain;charset=utf-8' }
            })
            .then(res => res.text())
            .then(data => {
                if (data === 'Success') {
                    formMessage.style.display = 'block';
                    formMessage.style.color = '#15803d';
                    formMessage.textContent = 'Kiitos viestistäsi! Palaamme asiaan pian.';
                    form.reset();
                } else {
                    throw new Error('Script Error');
                }
            })
            .catch(() => {
                formMessage.style.display = 'block';
                formMessage.style.color = '#b91c1c';
                formMessage.textContent = 'Jotain meni pieleen. Yritä uudelleen tai ota yhteyttä sähköpostilla.';
            })
            .finally(() => {
                submitBtn.textContent = 'Lähetä tarjouspyyntö';
                submitBtn.disabled = false;
            });
        });
    }
});
