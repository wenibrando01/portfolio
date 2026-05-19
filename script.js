(() => {
	const menuBtn = document.getElementById('menu-btn');
	const nav = document.getElementById('site-nav');
	const navLinks = Array.from(document.querySelectorAll('.nav__link'));
	const yearEl = document.getElementById('year');
	const contactForm = document.getElementById('contact-form');
	const emailText = document.getElementById('email-text');
	const typingEl = document.querySelector('[data-typing]');
	const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));

	const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;

	if (yearEl) yearEl.textContent = String(new Date().getFullYear());

	const setActive = (activeId) => {
		navLinks.forEach((a) => a.classList.remove('is-active'));
		const active = navLinks.find((a) => a.getAttribute('href') === `#${activeId}`);
		if (active) active.classList.add('is-active');
	};

	// Reveal helpers
	const revealAll = () => {
		revealEls.forEach((el) => el.classList.add('is-visible'));
	};

	const revealInView = () => {
		const thresholdY = window.innerHeight * 0.92;
		revealEls.forEach((el) => {
			if (el.classList.contains('is-visible')) return;
			const rect = el.getBoundingClientRect();
			if (rect.top < thresholdY && rect.bottom > 0) el.classList.add('is-visible');
		});
	};

	if (revealEls.length) {
		if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
			revealAll();
		} else {
			revealInView();
			const io = new IntersectionObserver(
				(entries) => {
					entries.forEach((entry) => {
						if (!entry.isIntersecting) return;
						entry.target.classList.add('is-visible');
						io.unobserve(entry.target);
					});
				},
				{ threshold: 0.16, rootMargin: '0px 0px -10% 0px' },
			);

			revealEls.forEach((el) => io.observe(el));
		}
	}

	// Typing effect (types once)
	if (typingEl && !prefersReducedMotion) {
		const fullText = (typingEl.getAttribute('data-typing') || typingEl.textContent || '').trim();
		if (fullText) {
			let i = 1;
			typingEl.textContent = fullText.slice(0, i);
			const speedMs = 24;
			const timer = window.setInterval(() => {
				i += 1;
				typingEl.textContent = fullText.slice(0, i);
				if (i >= fullText.length) window.clearInterval(timer);
			}, speedMs);
		}
	}

	// Ripple effect
	const addRipple = (el, clientX, clientY) => {
		const rect = el.getBoundingClientRect();
		const size = Math.max(rect.width, rect.height) * 1.25;
		const x = Number.isFinite(clientX) ? clientX - rect.left : rect.width / 2;
		const y = Number.isFinite(clientY) ? clientY - rect.top : rect.height / 2;

		const ink = document.createElement('span');
		ink.className = 'ripple-ink';
		ink.style.width = `${size}px`;
		ink.style.height = `${size}px`;
		ink.style.left = `${x}px`;
		ink.style.top = `${y}px`;

		el.appendChild(ink);
		ink.addEventListener('animationend', () => ink.remove(), { once: true });
	};

	document.addEventListener('click', (e) => {
		const target = e.target;
		if (!(target instanceof Element)) return;
		const el = target.closest('[data-ripple]');
		if (!(el instanceof HTMLElement)) return;
		addRipple(el, e.clientX, e.clientY);
	});

	const setNavOpen = (open) => {
		document.body.classList.toggle('nav-open', open);
		if (menuBtn) menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
	};

	if (menuBtn) {
		menuBtn.addEventListener('click', () => {
			const open = !document.body.classList.contains('nav-open');
			setNavOpen(open);
		});
	}

	document.addEventListener('click', (e) => {
		if (!document.body.classList.contains('nav-open')) return;
		const target = e.target;
		if (!(target instanceof Element)) return;
		const clickedInsideNav = nav?.contains(target) ?? false;
		const clickedMenuBtn = menuBtn?.contains(target) ?? false;
		if (!clickedInsideNav && !clickedMenuBtn) setNavOpen(false);
	});

	// Smooth scroll for all internal section links
	const scrollLinks = Array.from(document.querySelectorAll('a[href^="#"]')).filter((a) => {
		const href = a.getAttribute('href');
		if (!href || href === '#') return false;
		const id = href.slice(1);
		return Boolean(document.getElementById(id));
	});

	scrollLinks.forEach((link) => {
		link.addEventListener('click', (e) => {
			const href = link.getAttribute('href');
			if (!href || !href.startsWith('#')) return;
			const id = href.slice(1);
			const target = document.getElementById(id);
			if (!target) return;

			e.preventDefault();
			setNavOpen(false);
				if (navLinks.some((a) => a.getAttribute('href') === `#${id}`)) setActive(id);
			history.pushState(null, '', `#${id}`);
			target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
		});
	});

	const scrollToCurrentHash = () => {
		const id = (window.location.hash || '').slice(1);
		if (!id) return;
		const target = document.getElementById(id);
		if (!target) return;
		if (navLinks.some((a) => a.getAttribute('href') === `#${id}`)) setActive(id);
		target.scrollIntoView({ behavior: 'auto', block: 'start' });
	};

	window.addEventListener('popstate', scrollToCurrentHash);
	window.addEventListener('hashchange', scrollToCurrentHash);

	const sectionEls = navLinks
		.map((a) => {
			const id = a.getAttribute('href')?.slice(1);
			if (!id) return null;
			const section = document.getElementById(id);
			return section ? { id, section, link: a } : null;
		})
		.filter(Boolean);

	const onScroll = () => {
		const y = window.scrollY;
		const offset = 120;
		let current = 'home';
		for (const item of sectionEls) {
			if (!item) continue;
			const top = item.section.offsetTop - offset;
			if (y >= top) current = item.id;
		}
		setActive(current);
	};

	window.addEventListener('scroll', onScroll, { passive: true });
	onScroll();

	const setError = (name, message) => {
		const el = document.querySelector(`[data-error-for="${name}"]`);
		if (el) el.textContent = message;
	};

	const clearErrors = () => {
		['name', 'email', 'message'].forEach((k) => setError(k, ''));
	};

	const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

	if (contactForm) {
		contactForm.addEventListener('submit', (e) => {
			e.preventDefault();
			clearErrors();

			const data = new FormData(contactForm);
			const name = String(data.get('name') ?? '').trim();
			const email = String(data.get('email') ?? '').trim();
			const message = String(data.get('message') ?? '').trim();

			let ok = true;
			if (!name) {
				ok = false;
				setError('name', 'Please enter your name.');
			}
			if (!email || !isEmail(email)) {
				ok = false;
				setError('email', 'Please enter a valid email address.');
			}
			if (!message) {
				ok = false;
				setError('message', 'Please enter a message.');
			}
			if (!ok) return;

			const to = (emailText?.textContent || 'you@example.com').trim();
			const subject = encodeURIComponent(`Portfolio message from ${name}`);
			const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);

			window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
			contactForm.reset();
		});
        
	}
})();
