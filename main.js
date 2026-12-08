/* ==========================================================================
   PIENI WEB STUDIO - MAIN JAVASCRIPT
   Deferred, Lightweight, Zero Recursive Iframes, Accessible
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    // 1. SEO-Safe Typewriter (H1 text exists in HTML source; animates progressively)
    const typewriterEl = document.getElementById('typewriter-text');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (typewriterEl && !prefersReducedMotion) {
        const fullText = typewriterEl.dataset.text || typewriterEl.textContent.trim();
        typewriterEl.textContent = '';
        let idx = 0;
        const type = () => {
            if (idx < fullText.length) {
                typewriterEl.textContent += fullText.charAt(idx);
                idx++;
                const speed = fullText.charAt(idx - 1) === '|' ? 320 : 45 + Math.random() * 35;
                setTimeout(type, speed);
            }
        };
        setTimeout(type, 350);
    }

    // 2. Cookie Consent Banner
    const cookieBanner = document.getElementById('cookieBanner');
    if (cookieBanner && !localStorage.getItem('cookieConsent')) {
        setTimeout(() => { cookieBanner.style.display = 'block'; }, 1200);
    }

    // 3. Sticky Header
    const header = document.getElementById('header');
    if (header) {
        const onScroll = () => {
            if (window.scrollY > 40) header.classList.add('scrolled');
            else header.classList.remove('scrolled');
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    // 4. Mobile Menu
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

    // 5. Scroll Reveal Observer
    const animatedEls = document.querySelectorAll('.animate-on-scroll');
    if ('IntersectionObserver' in window && !prefersReducedMotion) {
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08 });
        animatedEls.forEach(el => observer.observe(el));
    } else {
        animatedEls.forEach(el => el.classList.add('visible'));
    }

    // 6. Portfolio Zoomable Preview Modal
    const previewModal = document.getElementById('previewModal');
    const previewModalTitle = document.getElementById('previewModalTitle');
    const previewModalBody = document.getElementById('previewModalBody');
    document.querySelectorAll('[data-preview-btn]').forEach(btn => {
        btn.addEventListener('click', () => {
            const card = btn.closest('.port-card');
            if (!card || !previewModal || !previewModalBody) return;
            const title = card.querySelector('.port-title')?.textContent || 'Esimerkkisivusto';
            const content = card.querySelector('.preview-window')?.innerHTML || '';
            const themeClass = Array.from(card.classList).find(c => c.startsWith('th-')) || '';
            previewModalTitle.textContent = `${title} — Konseptiesimerkki`;
            previewModalBody.className = `preview-modal-body ${themeClass}`;
            previewModalBody.innerHTML = content;
            previewModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    });

    // 7. Close Modals on Escape or Backdrop Click
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeDemoModal();
            closePreviewModal();
        }
    });
    window.addEventListener('click', (e) => {
        if (e.target === document.getElementById('demoModal')) closeDemoModal();
        if (e.target === document.getElementById('previewModal')) closePreviewModal();
    });

    // 8. Contact Form (Google Apps Script preserved)
    const form = document.getElementById('tarjousForm');
    const submitBtn = document.getElementById('submitBtn');
    const formMessage = document.getElementById('formMessage');
    const scriptURL = "https://script.google.com/macros/s/AKfycbzeb7AcPm7qXnPz8fjsyCoYfEno8RSYnxeXb5RJVDa2MJyIzONar7567t7dml7canHV/exec";

    if (form) {
        form.addEventListener('submit', e => {
            e.preventDefault();
            submitBtn.textContent = 'Lähetetään...';
            submitBtn.disabled = true;
            formMessage.style.display = 'none';

            const formData = {
                nimi: document.getElementById('form-nimi').value.trim(),
                yritys: document.getElementById('form-yritys').value.trim(),
                sahkoposti: document.getElementById('form-sahkoposti').value.trim(),
                puhelin: document.getElementById('form-puhelin').value.trim(),
                toimiala: document.getElementById('form-toimiala').value.trim(),
                sivutyyppi: document.getElementById('form-sivutyyppi').value.trim(),
                viesti: document.getElementById('form-viesti').value.trim()
            };

            fetch(scriptURL, {
                method: 'POST',
                body: JSON.stringify(formData),
                headers: { "Content-Type": "text/plain;charset=utf-8" }
            })
            .then(res => res.text())
            .then(data => {
                if (data === "Success") {
                    formMessage.style.display = 'block';
                    formMessage.style.color = '#15803d';
                    formMessage.textContent = 'Kiitos viestistäsi! Palaan asiaan pian.';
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
                submitBtn.textContent = 'Lähetä';
                submitBtn.disabled = false;
            });
        });
    }

    // 9. Domain Search (RDAP preserved, Finnish error message fixed)
    const domainForm = document.getElementById('domainSearchForm');
    const domainInput = document.getElementById('domainInput');
    const domainResult = document.getElementById('domainResult');
    const domainLoader = document.getElementById('domainLoader');

    if (domainForm) {
        domainForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            let domain = domainInput.value.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
            if (!domain) return;
            if (!domain.includes('.')) { domain += '.fi'; domainInput.value = domain; }

            domainResult.className = 'domain-result';
            domainResult.style.display = 'none';
            domainLoader.style.display = 'block';

            try {
                const response = await fetch(`https://rdap.org/domain/${encodeURIComponent(domain)}`);
                domainLoader.style.display = 'none';
                if (response.status === 404) {
                    domainResult.style.display = 'block';
                    domainResult.className = 'domain-result available';
                    domainResult.innerHTML = `Mahtavaa! <strong>${escapeHtml(domain)}</strong> vaikuttaa olevan vapaana.<br><br><a href="#yhteys" class="btn btn-primary" style="padding: 0.6rem 1.4rem; font-size: 0.9rem;">Pyydä tarjous ja varaa verkkotunnus</a>`;
                } else if (response.status === 200) {
                    domainResult.style.display = 'block';
                    domainResult.className = 'domain-result unavailable';
                    domainResult.innerHTML = `Valitettavasti <strong>${escapeHtml(domain)}</strong> on jo varattu. Kokeile toista nimeä tai päätettä (esim. .com tai .net).`;
                } else {
                    domainResult.style.display = 'block';
                    domainResult.className = 'domain-result unavailable';
                    domainResult.textContent = 'Haku ei ole juuri nyt käytettävissä. Yritä hetken kuluttua uudelleen.';
                }
            } catch {
                domainLoader.style.display = 'none';
                domainResult.style.display = 'block';
                domainResult.className = 'domain-result unavailable';
                domainResult.textContent = 'Tapahtui yhteysvirhe. Yritä hetken kuluttua uudelleen.';
            }
        });
    }

    // 10. Lux CTA High-Five Button
    const cta = document.getElementById('luxCta');
    const nameRing = document.getElementById('luxNameRing');
    const holdProgress = document.getElementById('holdProgress');
    if (cta && nameRing && holdProgress) {
        const NAME_TEXT = "Pieni Web Studio  •  Anna ylävitonen  •  ";
        const chars = Array.from(NAME_TEXT);
        const step = 360 / chars.length;
        nameRing.innerHTML = '';
        chars.forEach((c, i) => {
            const span = document.createElement('span');
            span.textContent = c === ' ' ? '\u00A0' : c;
            span.style.cssText = `position:absolute;left:50%;top:50%;font-weight:800;font-size:13px;color:var(--primary);transform:translate(-50%,-50%) rotate(${i * step}deg) translateY(-70px);`;
            nameRing.appendChild(span);
        });
        nameRing.classList.add('is-ready');

        const HOLD_MS = 900;
        const CIRC = 2 * Math.PI * 86;
        let holding = false, start = 0, raf = 0;

        const setProg = (p) => {
            holdProgress.setAttribute('stroke-dasharray', `${CIRC} ${CIRC}`);
            holdProgress.setAttribute('stroke-dashoffset', `${CIRC * (1 - p)}`);
        };
        const tick = (now) => {
            if (!holding) return;
            const p = Math.min(1, (now - start) / HOLD_MS);
            setProg(p);
            if (p >= 1) {
                holding = false;
                cta.classList.remove('is-holding');
                setProg(0);
                const target = document.getElementById('yhteys');
                if (target) target.scrollIntoView({ behavior: 'smooth' });
                return;
            }
            raf = requestAnimationFrame(tick);
        };
        const stopHold = () => {
            holding = false;
            cta.classList.remove('is-holding');
            setProg(0);
            if (raf) cancelAnimationFrame(raf);
        };
        cta.addEventListener('pointerdown', () => {
            holding = true; start = performance.now();
            cta.classList.add('is-holding');
            raf = requestAnimationFrame(tick);
        });
        cta.addEventListener('pointerup', stopHold);
        cta.addEventListener('pointerleave', stopHold);
        cta.addEventListener('pointercancel', stopHold);
    }
});

function acceptCookies(type) {
    localStorage.setItem('cookieConsent', type);
    const cookieBanner = document.getElementById('cookieBanner');
    if (cookieBanner) cookieBanner.style.display = 'none';
}

function openDemoModal() {
    const m = document.getElementById('demoModal');
    if (m) { m.classList.add('active'); document.body.style.overflow = 'hidden'; }
}

function closeDemoModal() {
    const m = document.getElementById('demoModal');
    if (m) { m.classList.remove('active'); document.body.style.overflow = ''; }
}

function closePreviewModal() {
    const m = document.getElementById('previewModal');
    if (m) { m.classList.remove('active'); document.body.style.overflow = ''; }
}

function escapeHtml(str) {
    return str.replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}
