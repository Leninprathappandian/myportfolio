// ==========================================
// 3D GRADIENT MESH PORTFOLIO CONTROLLER
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

    // ------------------------------------------
    // 1. DYNAMIC COPYRIGHT YEAR
    // ------------------------------------------
    const yearEl = document.getElementById('copyright-year');
    if (yearEl) {
        yearEl.textContent = String(new Date().getFullYear());
    }

    // ------------------------------------------
    // 2. NAVIGATION, ACTIVE PILL & SCROLL-SPY
    // ------------------------------------------
    const nav = document.getElementById('main-nav');
    const backToTopBtn = document.getElementById('back-to-top');
    const desktopNavList = document.getElementById('desktop-nav-links');
    const navActivePill = desktopNavList ? desktopNavList.querySelector('.nav-active-pill') : null;
    const mobileLinks = document.querySelectorAll('.mobile-nav-links a');
    const allNavLinks = document.querySelectorAll('.nav-links a, .mobile-nav-links a');

    function positionActivePill(activeLink) {
        if (!navActivePill || !desktopNavList || !activeLink || window.innerWidth <= 960) {
            if (navActivePill) navActivePill.style.opacity = '0';
            return;
        }
        const listRect = desktopNavList.getBoundingClientRect();
        const linkRect = activeLink.getBoundingClientRect();
        const offsetLeft = linkRect.left - listRect.left - 4;
        navActivePill.style.width = `${linkRect.width}px`;
        navActivePill.style.transform = `translateX(${offsetLeft}px)`;
        navActivePill.style.opacity = '1';
    }

    function setActiveSection(sectionId) {
        const targetId = sectionId === 'hero' ? 'about' : sectionId;
        let activeDesktopLink = null;

        allNavLinks.forEach((link) => {
            const href = link.getAttribute('href') || '';
            const isMatch = href === `#${targetId}`;
            link.classList.toggle('active', isMatch);
            if (isMatch && link.closest('#desktop-nav-links')) {
                activeDesktopLink = link;
            }
        });

        positionActivePill(activeDesktopLink);
    }

    const initialActive = document.querySelector('.nav-links a.active');
    if (initialActive) {
        requestAnimationFrame(() => positionActivePill(initialActive));
    }
    window.addEventListener('resize', () => {
        const currentActive = document.querySelector('.nav-links a.active');
        positionActivePill(currentActive);
    });

    // Parallax elements (background orbs & spheres)
    // Decorative background parallax removed for the cleaner professional design.
    const parallaxNodes = [];

    let scrollTicking = false;
    const handleScrollVisuals = () => {
        const y = window.scrollY;
        if (nav) nav.classList.toggle('scrolled', y > 32);
        if (backToTopBtn) backToTopBtn.classList.toggle('visible', y > 320);

        if (parallaxNodes.length > 0 && window.innerWidth >= 768) {
            parallaxNodes.forEach((node) => {
                const factor = parseFloat(node.getAttribute('data-parallax') || '0');
                const offset = y * factor;
                node.style.marginTop = `${offset.toFixed(1)}px`;
            });
        }

        scrollTicking = false;
    };

    window.addEventListener(
        'scroll',
        () => {
            if (!scrollTicking) {
                requestAnimationFrame(handleScrollVisuals);
                scrollTicking = true;
            }
        },
        { passive: true }
    );
    handleScrollVisuals();

    const trackedSections = document.querySelectorAll('main > section[id]');
    if (trackedSections.length > 0 && 'IntersectionObserver' in window) {
        const sectionObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setActiveSection(entry.target.id);
                    }
                });
            },
            {
                rootMargin: '-38% 0px -52% 0px',
                threshold: 0
            }
        );

        trackedSections.forEach((sec) => sectionObserver.observe(sec));
    }

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: prefersReducedMotion ? 'auto' : 'smooth'
            });
        });
    }

    // ------------------------------------------
    // 3. MOBILE MENU DRAWER
    // ------------------------------------------
    const mobileBtn = document.getElementById('mobile-menu-toggle');
    const mobileOverlay = document.getElementById('mobile-menu-overlay');

    function setMobileMenuState(isOpen) {
        if (!mobileBtn || !mobileOverlay) return;
        mobileOverlay.classList.toggle('active', isOpen);
        mobileBtn.setAttribute('aria-expanded', String(isOpen));
        mobileOverlay.setAttribute('aria-hidden', String(!isOpen));
        document.body.style.overflow = isOpen ? 'hidden' : '';
    }

    if (mobileBtn && mobileOverlay) {
        mobileBtn.addEventListener('click', () => {
            const isOpen = !mobileOverlay.classList.contains('active');
            setMobileMenuState(isOpen);
        });

        mobileLinks.forEach((link) => {
            link.addEventListener('click', () => setMobileMenuState(false));
        });

        const mobileResumeBtn = mobileOverlay.querySelector('.mobile-menu-footer a');
        if (mobileResumeBtn) {
            mobileResumeBtn.addEventListener('click', () => setMobileMenuState(false));
        }
    }

    // ------------------------------------------
    // 4. THEME SWITCHER (DARK / LIGHT)
    // ------------------------------------------
    const themeToggleBtn = document.getElementById('theme-toggle');
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            document.body.classList.toggle('light-theme');
            const isLight = document.body.classList.contains('light-theme');
            try {
                localStorage.setItem('theme', isLight ? 'light' : 'dark');
            } catch (e) { }
        });
    }

    // ------------------------------------------
    // 5. 3D TILT CARDS, MAGNETIC BUTTONS & MOUSE SPOTLIGHT
    // ------------------------------------------
    if (!prefersReducedMotion && hasFinePointer) {
        // Restrained card interaction: keep gentle tilt without mouse-follow lighting.
        // B. 3D Tilt cards & 3D hero profile stage
        document.querySelectorAll('[data-tilt]').forEach((card) => {
            const isProfile = card.getAttribute('data-tilt') === 'profile';
            const maxTilt = isProfile ? 9 : 6;
            let tiltRaf = null;

            card.addEventListener('mousemove', (e) => {
                if (window.innerWidth < 960) return;
                const rect = card.getBoundingClientRect();
                const relX = (e.clientX - rect.left) / rect.width;
                const relY = (e.clientY - rect.top) / rect.height;

                const rotateY = (relX - 0.5) * (maxTilt * 2);
                const rotateX = (0.5 - relY) * (maxTilt * 2);

                if (tiltRaf) cancelAnimationFrame(tiltRaf);
                tiltRaf = requestAnimationFrame(() => {
                    card.style.setProperty('--tilt-glow-x', `${(relX * 100).toFixed(1)}%`);
                    card.style.setProperty('--tilt-glow-y', `${(relY * 100).toFixed(1)}%`);
                    card.style.transform = isProfile
                        ? `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`
                        : `perspective(1100px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
                });
            });

            card.addEventListener('mouseleave', () => {
                if (tiltRaf) cancelAnimationFrame(tiltRaf);
                card.style.transform = '';
            });
        });

        // C. Magnetic buttons
        document.querySelectorAll('.btn-magnetic').forEach((btn) => {
            let magRaf = null;

            btn.addEventListener('mousemove', (e) => {
                if (window.innerWidth < 960) return;
                const rect = btn.getBoundingClientRect();
                const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
                const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 8;

                if (magRaf) cancelAnimationFrame(magRaf);
                magRaf = requestAnimationFrame(() => {
                    btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${(dy - 2).toFixed(1)}px, 0)`;
                });
            });

            btn.addEventListener('mouseleave', () => {
                if (magRaf) cancelAnimationFrame(magRaf);
                btn.style.transform = '';
            });
        });
    }

    // D. Subtle floating particle field
    const particleCanvas = document.getElementById('bg-particles');
    if (particleCanvas && !prefersReducedMotion && window.innerWidth >= 768) {
        const ctx = particleCanvas.getContext('2d');
        if (ctx) {
            let width = (particleCanvas.width = window.innerWidth);
            let height = (particleCanvas.height = window.innerHeight);

            const palette = ['99, 102, 241', '139, 92, 246', '34, 211, 238'];
            const particles = Array.from({ length: 24 }, (_, idx) => ({
                x: Math.random() * width,
                y: Math.random() * height,
                r: 1.1 + Math.random() * 1.5,
                vx: (Math.random() - 0.5) * 0.24,
                vy: (Math.random() - 0.5) * 0.24,
                alpha: 0.16 + Math.random() * 0.28,
                rgb: palette[idx % palette.length]
            }));

            let animId = null;
            const drawParticles = () => {
                ctx.clearRect(0, 0, width, height);
                for (let i = 0; i < particles.length; i++) {
                    const p = particles[i];
                    p.x += p.vx;
                    p.y += p.vy;

                    if (p.x < 0) p.x = width;
                    if (p.x > width) p.x = 0;
                    if (p.y < 0) p.y = height;
                    if (p.y > height) p.y = 0;

                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(${p.rgb}, ${p.alpha})`;
                    ctx.fill();
                }

                animId = requestAnimationFrame(drawParticles);
            };

            drawParticles();

            window.addEventListener('resize', () => {
                if (window.innerWidth < 768) {
                    if (animId) cancelAnimationFrame(animId);
                    ctx.clearRect(0, 0, width, height);
                    return;
                }
                width = particleCanvas.width = window.innerWidth;
                height = particleCanvas.height = window.innerHeight;
            });
        }
    }

    // ------------------------------------------
    // 6. PROJECT FILTERING
    // ------------------------------------------
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');
    const emptyStateEl = document.getElementById('projects-empty-state');

    filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            filterBtns.forEach((b) => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');

            const filterVal = btn.getAttribute('data-filter');
            let visibleCount = 0;

            projectCards.forEach((card, idx) => {
                const toolsAttr = card.getAttribute('data-tools') || '';
                const cardTools = toolsAttr.split(/\s+/);
                const matches = filterVal === 'all' || cardTools.includes(filterVal);

                if (matches) {
                    visibleCount++;
                    card.classList.remove('is-hidden');
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(12px)';
                    requestAnimationFrame(() => {
                        setTimeout(() => {
                            card.style.opacity = '1';
                            card.style.transform = '';
                        }, idx * 45);
                    });
                } else {
                    card.classList.add('is-hidden');
                }
            });

            if (emptyStateEl) {
                emptyStateEl.hidden = visibleCount > 0;
            }
        });
    });

    // ------------------------------------------
    // 7. INTERACTIVE DASHBOARD SIMULATOR ENGINE
    //    (Explicitly labeled as Illustrative Demo Data)
    // ------------------------------------------
    const simulatorData = {
        ecommerce: {
            title: 'E-Commerce Purchase Pattern Analysis',
            subtitle: 'Illustrative Demo Data — Cohort Retention & Basket Simulation',
            filters: ['Full Year', 'Q1 Period', 'Q2 Period', 'Q3 Period', 'Q4 Period'],
            kpis: {
                'Full Year': [
                    { label: 'Sample Revenue', val: '$124,850', trend: 'Demo Benchmark', isPos: true },
                    { label: 'Avg Basket (AOV)', val: '$74.50', trend: 'Illustrative', isPos: true },
                    { label: 'Repeat Buy Share', val: '34.2%', trend: 'Cohort Metric', isPos: true },
                    { label: 'Sample CAC', val: '$18.40', trend: 'Simulated KPI', isPos: true }
                ],
                'Q1 Period': [
                    { label: 'Sample Revenue', val: '$28,450', trend: 'Q1 Demo Slice', isPos: true },
                    { label: 'Avg Basket (AOV)', val: '$72.10', trend: '-1.2% vs Avg', isPos: false },
                    { label: 'Repeat Buy Share', val: '31.5%', trend: 'Cohort Metric', isPos: true },
                    { label: 'Sample CAC', val: '$19.10', trend: 'Simulated KPI', isPos: true }
                ],
                'Q2 Period': [
                    { label: 'Sample Revenue', val: '$32,100', trend: 'Q2 Demo Slice', isPos: true },
                    { label: 'Avg Basket (AOV)', val: '$75.80', trend: '+1.7% vs Avg', isPos: true },
                    { label: 'Repeat Buy Share', val: '34.8%', trend: 'Cohort Metric', isPos: true },
                    { label: 'Sample CAC', val: '$18.20', trend: 'Simulated KPI', isPos: true }
                ],
                'Q3 Period': [
                    { label: 'Sample Revenue', val: '$30,900', trend: 'Q3 Demo Slice', isPos: true },
                    { label: 'Avg Basket (AOV)', val: '$74.00', trend: 'Near Avg', isPos: true },
                    { label: 'Repeat Buy Share', val: '33.9%', trend: 'Cohort Metric', isPos: true },
                    { label: 'Sample CAC', val: '$18.50', trend: 'Simulated KPI', isPos: true }
                ],
                'Q4 Period': [
                    { label: 'Sample Revenue', val: '$33,400', trend: 'Peak Demo Slice', isPos: true },
                    { label: 'Avg Basket (AOV)', val: '$76.10', trend: '+2.1% vs Avg', isPos: true },
                    { label: 'Repeat Buy Share', val: '36.6%', trend: 'Cohort Metric', isPos: true },
                    { label: 'Sample CAC', val: '$17.80', trend: 'Simulated KPI', isPos: true }
                ]
            },
            chartLeftTitle: 'Sales Volume & Conversion Trend (Demo)',
            chartLeftLegend: ['Sales Vol ($)', 'Conversion Rate (%)'],
            chartRightTitle: 'Category Mix Distribution (Demo)',
            chartData: {
                'Full Year': {
                    left: [
                        { x: 30, y: 140, label: 'Jan', v1: '$8.4k', v2: '2.1%' },
                        { x: 90, y: 110, label: 'Mar', v1: '$10.5k', v2: '2.5%' },
                        { x: 150, y: 80, label: 'Jun', v1: '$12.8k', v2: '2.8%' },
                        { x: 210, y: 90, label: 'Sep', v1: '$11.2k', v2: '2.7%' },
                        { x: 270, y: 40, label: 'Dec', v1: '$15.4k', v2: '3.2%' }
                    ],
                    right: [
                        { label: 'Electronics', val: 85, display: '42%' },
                        { label: 'Fashion', val: 65, display: '31%' },
                        { label: 'Home Decor', val: 40, display: '18%' },
                        { label: 'Office Sup', val: 20, display: '9%' }
                    ]
                },
                'Q1 Period': {
                    left: [
                        { x: 30, y: 150, label: 'Jan', v1: '$7.2k', v2: '1.9%' },
                        { x: 90, y: 135, label: 'Feb', v1: '$8.5k', v2: '2.0%' },
                        { x: 150, y: 110, label: 'Mar', v1: '$10.5k', v2: '2.5%' },
                        { x: 210, y: 120, label: 'Wk 11', v1: '$9.8k', v2: '2.2%' },
                        { x: 270, y: 125, label: 'Wk 12', v1: '$9.4k', v2: '2.1%' }
                    ],
                    right: [
                        { label: 'Electronics', val: 78, display: '39%' },
                        { label: 'Fashion', val: 72, display: '34%' },
                        { label: 'Home Decor', val: 36, display: '17%' },
                        { label: 'Office Sup', val: 22, display: '10%' }
                    ]
                },
                'Q2 Period': {
                    left: [
                        { x: 30, y: 120, label: 'Apr', v1: '$10.2k', v2: '2.4%' },
                        { x: 90, y: 105, label: 'May', v1: '$11.0k', v2: '2.6%' },
                        { x: 150, y: 80, label: 'Jun', v1: '$12.8k', v2: '2.8%' },
                        { x: 210, y: 95, label: 'Wk 24', v1: '$11.5k', v2: '2.6%' },
                        { x: 270, y: 90, label: 'Wk 26', v1: '$12.0k', v2: '2.7%' }
                    ],
                    right: [
                        { label: 'Electronics', val: 90, display: '45%' },
                        { label: 'Fashion', val: 60, display: '29%' },
                        { label: 'Home Decor', val: 38, display: '18%' },
                        { label: 'Office Sup', val: 18, display: '8%' }
                    ]
                },
                'Q3 Period': {
                    left: [
                        { x: 30, y: 105, label: 'Jul', v1: '$11.1k', v2: '2.6%' },
                        { x: 90, y: 115, label: 'Aug', v1: '$10.4k', v2: '2.5%' },
                        { x: 150, y: 90, label: 'Sep', v1: '$11.2k', v2: '2.7%' },
                        { x: 210, y: 80, label: 'Wk 37', v1: '$12.5k', v2: '2.9%' },
                        { x: 270, y: 70, label: 'Wk 39', v1: '$13.2k', v2: '3.0%' }
                    ],
                    right: [
                        { label: 'Electronics', val: 82, display: '41%' },
                        { label: 'Fashion', val: 68, display: '32%' },
                        { label: 'Home Decor', val: 42, display: '19%' },
                        { label: 'Office Sup', val: 16, display: '8%' }
                    ]
                },
                'Q4 Period': {
                    left: [
                        { x: 30, y: 80, label: 'Oct', v1: '$12.4k', v2: '2.9%' },
                        { x: 90, y: 65, label: 'Nov', v1: '$13.9k', v2: '3.1%' },
                        { x: 150, y: 40, label: 'Dec', v1: '$15.4k', v2: '3.2%' },
                        { x: 210, y: 55, label: 'Wk 50', v1: '$14.2k', v2: '3.0%' },
                        { x: 270, y: 60, label: 'Wk 52', v1: '$13.8k', v2: '3.0%' }
                    ],
                    right: [
                        { label: 'Electronics', val: 88, display: '43%' },
                        { label: 'Fashion', val: 62, display: '29%' },
                        { label: 'Home Decor', val: 44, display: '20%' },
                        { label: 'Office Sup', val: 18, display: '8%' }
                    ]
                }
            },
            insights:
                'Illustrative demo dataset demonstrating how SQL cohort segmentation and Power BI DAX measures track repeat-purchase behavior and category mix across quarters.',
            insightsPoints: [
                '<strong>Cohort Tracking:</strong> Compares repeat-purchase share across quarterly buyer cohorts.',
                '<strong>Basket Segmentation:</strong> Monitors Average Order Value shifts alongside category concentration.',
                '<strong>Funnel Diagnostics:</strong> Highlights lower-converting product segments for targeted UX review.'
            ]
        },
        hr: {
            title: 'HR Analytics Attrition Monitor',
            subtitle: 'IBM HR Sample Dataset (1,470 Employees) — Interactive Department Slice',
            filters: ['All Depts', 'Research & Dev', 'Sales Division', 'Human Resources'],
            kpis: {
                'All Depts': [
                    { label: 'Employee Count', val: '1,470', trend: 'Sample Dataset', isPos: true },
                    { label: 'Attrition Rate', val: '16.12%', trend: '237 Exits', isPos: false },
                    { label: 'Average Age', val: '36.92 yrs', trend: 'Workforce Avg', isPos: true },
                    { label: 'Avg Monthly Pay', val: '$6.50K', trend: 'Sample Mean', isPos: true }
                ],
                'Research & Dev': [
                    { label: 'Employee Count', val: '961', trend: '65.4% of Total', isPos: true },
                    { label: 'Attrition Rate', val: '13.8%', trend: '133 Exits', isPos: true },
                    { label: 'Average Age', val: '37.0 yrs', trend: 'Dept Avg', isPos: true },
                    { label: 'Avg Monthly Pay', val: '$6.28K', trend: 'Sample Mean', isPos: true }
                ],
                'Sales Division': [
                    { label: 'Employee Count', val: '446', trend: '30.3% of Total', isPos: true },
                    { label: 'Attrition Rate', val: '20.6%', trend: '92 Exits', isPos: false },
                    { label: 'Average Age', val: '36.5 yrs', trend: 'Dept Avg', isPos: true },
                    { label: 'Avg Monthly Pay', val: '$6.96K', trend: 'Sample Mean', isPos: true }
                ],
                'Human Resources': [
                    { label: 'Employee Count', val: '63', trend: '4.3% of Total', isPos: true },
                    { label: 'Attrition Rate', val: '19.0%', trend: '12 Exits', isPos: false },
                    { label: 'Average Age', val: '37.8 yrs', trend: 'Dept Avg', isPos: true },
                    { label: 'Avg Monthly Pay', val: '$6.65K', trend: 'Sample Mean', isPos: true }
                ]
            },
            chartLeftTitle: 'Attrition Distribution by Tenure Bracket (Demo)',
            chartLeftLegend: ['Attrition Count', 'Segment Rate'],
            chartRightTitle: 'Overtime & Factor Breakdown (Demo)',
            chartData: {
                'All Depts': {
                    left: [
                        { x: 30, y: 120, label: '<2 Yrs', v1: '82 cases', v2: '28%' },
                        { x: 90, y: 140, label: '3-5 Yrs', v1: '54 cases', v2: '18%' },
                        { x: 150, y: 155, label: '6-8 Yrs', v1: '28 cases', v2: '11%' },
                        { x: 210, y: 165, label: '9-10 Yrs', v1: '15 cases', v2: '6%' },
                        { x: 270, y: 175, label: '10+ Yrs', v1: '8 cases', v2: '3%' }
                    ],
                    right: [
                        { label: 'Overtime Yes', val: 108, display: '53.6%' },
                        { label: 'Overtime No', val: 92, display: '46.4%' },
                        { label: 'Low Salary', val: 74, display: '113 ex' },
                        { label: '26-35 Age', val: 84, display: '116 ex' }
                    ]
                },
                'Research & Dev': {
                    left: [
                        { x: 30, y: 130, label: '<2 Yrs', v1: '48 cases', v2: '22%' },
                        { x: 90, y: 148, label: '3-5 Yrs', v1: '32 cases', v2: '14%' },
                        { x: 150, y: 160, label: '6-8 Yrs', v1: '16 cases', v2: '9%' },
                        { x: 210, y: 168, label: '9-10 Yrs', v1: '9 cases', v2: '5%' },
                        { x: 270, y: 175, label: '10+ Yrs', v1: '5 cases', v2: '3%' }
                    ],
                    right: [
                        { label: 'Overtime Yes', val: 96, display: '48%' },
                        { label: 'Overtime No', val: 104, display: '52%' },
                        { label: 'Lab Tech', val: 82, display: '62 ex' },
                        { label: 'Scientist', val: 64, display: '47 ex' }
                    ]
                },
                'Sales Division': {
                    left: [
                        { x: 30, y: 100, label: '<2 Yrs', v1: '30 cases', v2: '36%' },
                        { x: 90, y: 128, label: '3-5 Yrs', v1: '19 cases', v2: '24%' },
                        { x: 150, y: 145, label: '6-8 Yrs', v1: '10 cases', v2: '15%' },
                        { x: 210, y: 160, label: '9-10 Yrs', v1: '5 cases', v2: '8%' },
                        { x: 270, y: 172, label: '10+ Yrs', v1: '2 cases', v2: '4%' }
                    ],
                    right: [
                        { label: 'Overtime Yes', val: 112, display: '56%' },
                        { label: 'Overtime No', val: 88, display: '44%' },
                        { label: 'Sales Exec', val: 78, display: '57 ex' },
                        { label: 'Sales Rep', val: 58, display: '33 ex' }
                    ]
                },
                'Human Resources': {
                    left: [
                        { x: 30, y: 160, label: '<2 Yrs', v1: '4 cases', v2: '31%' },
                        { x: 90, y: 168, label: '3-5 Yrs', v1: '3 cases', v2: '20%' },
                        { x: 150, y: 172, label: '6-8 Yrs', v1: '2 cases', v2: '12%' },
                        { x: 210, y: 176, label: '9-10 Yrs', v1: '1 case', v2: '8%' },
                        { x: 270, y: 178, label: '10+ Yrs', v1: '1 case', v2: '5%' }
                    ],
                    right: [
                        { label: 'Overtime Yes', val: 90, display: '45%' },
                        { label: 'Overtime No', val: 110, display: '55%' },
                        { label: 'HR Role', val: 62, display: '12 ex' },
                        { label: 'Early Ten', val: 48, display: '31%' }
                    ]
                }
            },
            insights:
                'Based on the 1,470-employee IBM HR sample dataset shown in the Power BI dashboard: 237 exits (16.12% attrition) occurred, concentrated in the 26–35 age bracket and among employees working overtime.',
            insightsPoints: [
                '<strong>Overtime Signal:</strong> Employees logging overtime accounted for 127 of 237 exits (53.59%).',
                '<strong>Department Split:</strong> Research &amp; Development had 133 exits, Sales 92, and Human Resources 12.',
                '<strong>Role Concentration:</strong> Laboratory Technicians (62) and Sales Executives (57) recorded the highest role-level counts.'
            ]
        },
        financial: {
            title: 'Financial Performance Dashboard',
            subtitle: 'Illustrative Demo Data — Regional Revenue & OPEX Ledger Simulation',
            filters: ['All Zones', 'Zone North', 'Zone East', 'Zone South'],
            kpis: {
                'All Zones': [
                    { label: 'Sample Revenue', val: '$485.4k', trend: 'Demo Ledger', isPos: true },
                    { label: 'Operating Margin', val: '22.4%', trend: 'Illustrative', isPos: true },
                    { label: 'Sample OPEX', val: '$376.6k', trend: 'Simulated Cost', isPos: false },
                    { label: 'Operating Profit', val: '$108.8k', trend: 'Demo Net', isPos: true }
                ],
                'Zone North': [
                    { label: 'Sample Revenue', val: '$165.2k', trend: 'North Slice', isPos: true },
                    { label: 'Operating Margin', val: '24.1%', trend: 'Highest Demo', isPos: true },
                    { label: 'Sample OPEX', val: '$125.3k', trend: 'Simulated Cost', isPos: false },
                    { label: 'Operating Profit', val: '$39.9k', trend: 'Demo Net', isPos: true }
                ],
                'Zone East': [
                    { label: 'Sample Revenue', val: '$172.8k', trend: 'East Slice', isPos: true },
                    { label: 'Operating Margin', val: '21.6%', trend: 'Mid Margin', isPos: true },
                    { label: 'Sample OPEX', val: '$135.4k', trend: 'Simulated Cost', isPos: false },
                    { label: 'Operating Profit', val: '$37.4k', trend: 'Demo Net', isPos: true }
                ],
                'Zone South': [
                    { label: 'Sample Revenue', val: '$147.4k', trend: 'South Slice', isPos: true },
                    { label: 'Operating Margin', val: '21.3%', trend: 'Watch Margin', isPos: false },
                    { label: 'Sample OPEX', val: '$115.9k', trend: 'Simulated Cost', isPos: false },
                    { label: 'Operating Profit', val: '$31.5k', trend: 'Demo Net', isPos: true }
                ]
            },
            chartLeftTitle: 'Quarterly Revenue vs OPEX Trend (Demo)',
            chartLeftLegend: ['Revenue ($k)', 'OPEX ($k)'],
            chartRightTitle: 'Operating Expense Mix (Demo)',
            chartData: {
                'All Zones': {
                    left: [
                        { x: 30, y: 130, label: 'Q1', v1: '$110k', v2: '$85k' },
                        { x: 90, y: 110, label: 'Q2', v1: '$120k', v2: '$92k' },
                        { x: 150, y: 95, label: 'Q3', v1: '$130k', v2: '$98k' },
                        { x: 210, y: 80, label: 'Q4', v1: '$140k', v2: '$101k' },
                        { x: 270, y: 70, label: 'Q1 Next', v1: '$145k', v2: '$102k' }
                    ],
                    right: [
                        { label: 'Warehouse', val: 86, display: '43%' },
                        { label: 'Fleet', val: 64, display: '32%' },
                        { label: 'Payroll', val: 36, display: '18%' },
                        { label: 'Overhead', val: 14, display: '7%' }
                    ]
                },
                'Zone North': {
                    left: [
                        { x: 30, y: 150, label: 'Q1', v1: '$35k', v2: '$28k' },
                        { x: 90, y: 140, label: 'Q2', v1: '$40k', v2: '$31k' },
                        { x: 150, y: 130, label: 'Q3', v1: '$42k', v2: '$32k' },
                        { x: 210, y: 120, label: 'Q4', v1: '$48k', v2: '$34k' },
                        { x: 270, y: 115, label: 'Q1 Next', v1: '$50k', v2: '$35k' }
                    ],
                    right: [
                        { label: 'Warehouse', val: 78, display: '39%' },
                        { label: 'Fleet', val: 68, display: '34%' },
                        { label: 'Payroll', val: 38, display: '19%' },
                        { label: 'Overhead', val: 16, display: '8%' }
                    ]
                },
                'Zone East': {
                    left: [
                        { x: 30, y: 145, label: 'Q1', v1: '$38k', v2: '$30k' },
                        { x: 90, y: 135, label: 'Q2', v1: '$42k', v2: '$33k' },
                        { x: 150, y: 125, label: 'Q3', v1: '$45k', v2: '$35k' },
                        { x: 210, y: 120, label: 'Q4', v1: '$47k', v2: '$37k' },
                        { x: 270, y: 118, label: 'Q1 Next', v1: '$48k', v2: '$37k' }
                    ],
                    right: [
                        { label: 'Warehouse', val: 84, display: '42%' },
                        { label: 'Fleet', val: 62, display: '31%' },
                        { label: 'Payroll', val: 38, display: '19%' },
                        { label: 'Overhead', val: 16, display: '8%' }
                    ]
                },
                'Zone South': {
                    left: [
                        { x: 30, y: 155, label: 'Q1', v1: '$37k', v2: '$27k' },
                        { x: 90, y: 150, label: 'Q2', v1: '$38k', v2: '$28k' },
                        { x: 150, y: 140, label: 'Q3', v1: '$43k', v2: '$31k' },
                        { x: 210, y: 130, label: 'Q4', v1: '$45k', v2: '$34k' },
                        { x: 270, y: 125, label: 'Q1 Next', v1: '$47k', v2: '$35k' }
                    ],
                    right: [
                        { label: 'Warehouse', val: 94, display: '47%' },
                        { label: 'Fleet', val: 60, display: '30%' },
                        { label: 'Payroll', val: 30, display: '15%' },
                        { label: 'Overhead', val: 16, display: '8%' }
                    ]
                }
            },
            insights:
                'Illustrative financial ledger simulation showcasing regional margin slicing, OPEX category distribution, and DAX drill-through dashboard structuring.',
            insightsPoints: [
                '<strong>Multi-Source ETL:</strong> Combines SQL and Power Query pipelines across 3,000+ financial records.',
                '<strong>Margin Tracking:</strong> Pairs quarterly revenue growth with operating expense ratios.',
                '<strong>Drill-Through Views:</strong> Supports regional and category-level variance inspection.'
            ]
        },
        student: {
            title: 'Academic Analytics Dashboard',
            subtitle: 'Illustrative Demo Data — Python (Pandas) & Power BI Risk Simulation',
            filters: ['All Students', 'High Study (5h+)', 'Low Study (<5h)'],
            kpis: {
                'All Students': [
                    { label: 'Sample Avg Score', val: '78.2%', trend: 'Demo Cohort', isPos: true },
                    { label: 'Attendance Mean', val: '88.1%', trend: 'Illustrative', isPos: true },
                    { label: 'Flagged Cohort', val: '54 records', trend: 'Risk Group', isPos: false },
                    { label: 'Sample Corr (R)', val: '0.76', trend: 'Illustrative', isPos: true }
                ],
                'High Study (5h+)': [
                    { label: 'Sample Avg Score', val: '86.5%', trend: '+8.3% vs Mean', isPos: true },
                    { label: 'Attendance Mean', val: '94.2%', trend: 'High Cohort', isPos: true },
                    { label: 'Flagged Cohort', val: '4 records', trend: 'Low Risk', isPos: true },
                    { label: 'Sample Corr (R)', val: '0.80', trend: 'Illustrative', isPos: true }
                ],
                'Low Study (<5h)': [
                    { label: 'Sample Avg Score', val: '68.4%', trend: '-9.8% vs Mean', isPos: false },
                    { label: 'Attendance Mean', val: '79.8%', trend: 'Low Cohort', isPos: false },
                    { label: 'Flagged Cohort', val: '50 records', trend: 'Needs Support', isPos: false },
                    { label: 'Sample Corr (R)', val: '0.68', trend: 'Illustrative', isPos: true }
                ]
            },
            chartLeftTitle: 'Attendance Tier vs Sample Score (Demo)',
            chartLeftLegend: ['Score (%)', 'Attendance (%)'],
            chartRightTitle: 'Weekly Study Hours Share (Demo)',
            chartData: {
                'All Students': {
                    left: [
                        { x: 30, y: 160, label: '<70%', v1: '52% score', v2: '65% att' },
                        { x: 90, y: 130, label: '80%', v1: '71% score', v2: '80% att' },
                        { x: 150, y: 105, label: '90%', v1: '82% score', v2: '90% att' },
                        { x: 210, y: 80, label: '95%', v1: '89% score', v2: '95% att' },
                        { x: 270, y: 50, label: '100%', v1: '95% score', v2: '100% att' }
                    ],
                    right: [
                        { label: '< 5 Hrs', val: 40, display: '20%' },
                        { label: '5-10 Hrs', val: 90, display: '45%' },
                        { label: '11-15 Hrs', val: 50, display: '25%' },
                        { label: '15+ Hrs', val: 20, display: '10%' }
                    ]
                },
                'High Study (5h+)': {
                    left: [
                        { x: 30, y: 140, label: '<70%', v1: '65% score', v2: '68% att' },
                        { x: 90, y: 110, label: '80%', v1: '78% score', v2: '81% att' },
                        { x: 150, y: 85, label: '90%', v1: '88% score', v2: '90% att' },
                        { x: 210, y: 70, label: '95%', v1: '92% score', v2: '95% att' },
                        { x: 270, y: 40, label: '100%', v1: '98% score', v2: '100% att' }
                    ],
                    right: [
                        { label: '< 5 Hrs', val: 4, display: '0%' },
                        { label: '5-10 Hrs', val: 110, display: '55%' },
                        { label: '11-15 Hrs', val: 60, display: '30%' },
                        { label: '15+ Hrs', val: 30, display: '15%' }
                    ]
                },
                'Low Study (<5h)': {
                    left: [
                        { x: 30, y: 170, label: '<70%', v1: '48% score', v2: '62% att' },
                        { x: 90, y: 150, label: '80%', v1: '62% score', v2: '79% att' },
                        { x: 150, y: 135, label: '90%', v1: '70% score', v2: '88% att' },
                        { x: 210, y: 120, label: '95%', v1: '75% score', v2: '94% att' },
                        { x: 270, y: 100, label: '100%', v1: '82% score', v2: '98% att' }
                    ],
                    right: [
                        { label: '< 5 Hrs', val: 140, display: '80%' },
                        { label: '5-10 Hrs', val: 40, display: '20%' },
                        { label: '11-15 Hrs', val: 4, display: '0%' },
                        { label: '15+ Hrs', val: 4, display: '0%' }
                    ]
                }
            },
            insights:
                'Illustrative academic analytics simulation demonstrating how Python (Pandas) EDA, Power Query, and MIS reporting surface study-habit and attendance signals across 1,000+ records.',
            insightsPoints: [
                '<strong>Data Quality:</strong> Cleaned and validated 1,000+ student records in Python (Pandas) and Power Query.',
                '<strong>Statistical EDA:</strong> Compares attendance brackets and weekly study-hour cohorts.',
                '<strong>MIS Reporting:</strong> Translates exploratory models into stakeholder-ready visual summaries.'
            ]
        }
    };

    const modal = document.getElementById('dashboard-simulator');
    const closeBtn = document.getElementById('close-simulator');
    const modalTitleEl = document.getElementById('modal-title');
    const dashTitle = document.getElementById('dash-title');
    const dashSubtitle = document.getElementById('dash-subtitle');
    const filtersBox = document.getElementById('dash-filters-box');
    const kpiGrid = document.getElementById('dash-kpi-grid');
    const leftTitle = document.getElementById('chart-left-title');
    const leftLegend = document.getElementById('chart-left-legend');
    const leftSvgBox = document.getElementById('chart-left-svg-box');
    const rightTitle = document.getElementById('chart-right-title');
    const rightSvgBox = document.getElementById('chart-right-svg-box');
    const insightsSummary = document.getElementById('dash-insights-summary');
    const insightsPoints = document.getElementById('dash-insights-points');

    let currentProjectKey = '';
    let lastTriggerEl = null;

    const tooltip = document.createElement('div');
    tooltip.className = 'chart-tooltip';
    tooltip.setAttribute('role', 'status');
    document.body.appendChild(tooltip);

    function showTooltip(html, clientX, clientY) {
        tooltip.innerHTML = html;
        tooltip.style.left = `${clientX}px`;
        tooltip.style.top = `${clientY - 14}px`;
        tooltip.style.opacity = '1';
    }

    function hideTooltip() {
        tooltip.style.opacity = '0';
    }

    function openSimulator(projectKey, triggerEl) {
        const config = simulatorData[projectKey];
        if (!config || !modal) return;

        currentProjectKey = projectKey;
        lastTriggerEl = triggerEl || document.activeElement;

        if (modalTitleEl) modalTitleEl.textContent = config.title;
        dashTitle.textContent = config.title;
        dashSubtitle.textContent = config.subtitle;
        leftTitle.textContent = config.chartLeftTitle;
        rightTitle.textContent = config.chartRightTitle;

        leftLegend.innerHTML = '';
        if (config.chartLeftLegend) {
            config.chartLeftLegend.forEach((leg, idx) => {
                const legItem = document.createElement('div');
                legItem.className = 'legend-item';
                const color = idx === 0 ? '#6366F1' : '#22D3EE';
                legItem.innerHTML = `<span class="legend-dot" style="background: ${color};"></span><span>${leg}</span>`;
                leftLegend.appendChild(legItem);
            });
        }

        filtersBox.innerHTML = '';
        config.filters.forEach((filter, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `dash-filter-btn ${idx === 0 ? 'active' : ''}`;
            btn.textContent = filter;
            btn.addEventListener('click', () => {
                filtersBox.querySelectorAll('.dash-filter-btn').forEach((b) => b.classList.remove('active'));
                btn.classList.add('active');
                updateSimulatorView(filter);
            });
            filtersBox.appendChild(btn);
        });

        updateSimulatorView(config.filters[0]);

        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        if (closeBtn) closeBtn.focus();
    }

    function closeSimulator() {
        if (!modal || !modal.classList.contains('active')) return;
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        hideTooltip();
        if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
            lastTriggerEl.focus();
        }
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', closeSimulator);
    }

    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeSimulator();
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (modal && modal.classList.contains('active')) {
                closeSimulator();
            } else if (mobileOverlay && mobileOverlay.classList.contains('active')) {
                setMobileMenuState(false);
                if (mobileBtn) mobileBtn.focus();
            }
        }
    });

    function updateSimulatorView(filterVal) {
        const pData = simulatorData[currentProjectKey];
        if (!pData) return;

        kpiGrid.innerHTML = '';
        pData.kpis[filterVal].forEach((k, idx) => {
            const card = document.createElement('div');
            card.className = 'kpi-card';
            card.style.animationDelay = `${idx * 45}ms`;
            const trendClass = k.isPos ? 'positive' : 'negative';

            card.innerHTML = `
                <span class="kpi-title">${k.label}</span>
                <span class="kpi-val">${k.val}</span>
                <span class="kpi-trend ${trendClass}">${k.trend}</span>
            `;
            kpiGrid.appendChild(card);
        });

        insightsSummary.textContent = pData.insights;
        insightsPoints.innerHTML = '';
        pData.insightsPoints.forEach((p) => {
            const li = document.createElement('li');
            li.innerHTML = p;
            insightsPoints.appendChild(li);
        });

        const cData = pData.chartData[filterVal];
        if (!cData) return;
        renderLeftChart(cData.left);
        renderRightChart(cData.right);
    }

    function renderLeftChart(dataPoints) {
        leftSvgBox.innerHTML = '';
        const ns = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('class', 'chart-svg');
        svg.setAttribute('viewBox', '0 0 300 205');

        const defs = document.createElementNS(ns, 'defs');
        defs.innerHTML = `
            <linearGradient id="simAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#8B5CF6" stop-opacity="0.34" />
                <stop offset="100%" stop-color="#6366F1" stop-opacity="0" />
            </linearGradient>
        `;
        svg.appendChild(defs);

        for (let i = 25; i <= 175; i += 37.5) {
            const line = document.createElementNS(ns, 'line');
            line.setAttribute('x1', '12');
            line.setAttribute('y1', i);
            line.setAttribute('x2', '288');
            line.setAttribute('y2', i);
            line.setAttribute('stroke', 'rgba(148, 163, 184, 0.14)');
            line.setAttribute('stroke-width', '1');
            svg.appendChild(line);
        }

        let pathD = '';
        dataPoints.forEach((pt, idx) => {
            pathD += `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y} `;
        });

        const firstPt = dataPoints[0];
        const lastPt = dataPoints[dataPoints.length - 1];
        const areaD = `${pathD} L ${lastPt.x} 178 L ${firstPt.x} 178 Z`;

        const areaPath = document.createElementNS(ns, 'path');
        areaPath.setAttribute('d', areaD);
        areaPath.setAttribute('fill', 'url(#simAreaGrad)');
        svg.appendChild(areaPath);

        const linePath = document.createElementNS(ns, 'path');
        linePath.setAttribute('d', pathD);
        linePath.setAttribute('fill', 'none');
        linePath.setAttribute('stroke', '#6366F1');
        linePath.setAttribute('stroke-width', '3');
        linePath.setAttribute('stroke-linecap', 'round');
        linePath.setAttribute('stroke-linejoin', 'round');
        linePath.setAttribute('class', 'chart-line-animated');
        svg.appendChild(linePath);

        dataPoints.forEach((pt) => {
            const dot = document.createElementNS(ns, 'circle');
            dot.setAttribute('cx', pt.x);
            dot.setAttribute('cy', pt.y);
            dot.setAttribute('r', '5');
            dot.setAttribute('fill', '#F8FAFC');
            dot.setAttribute('stroke', '#22D3EE');
            dot.setAttribute('stroke-width', '2.5');
            dot.style.cursor = 'pointer';

            const tipHtml = `<strong>${pt.label}</strong><br>${pt.v1} &bull; ${pt.v2}`;
            dot.addEventListener('mouseenter', (e) => {
                dot.setAttribute('r', '7');
                showTooltip(tipHtml, e.clientX, e.clientY);
            });
            dot.addEventListener('mousemove', (e) => {
                showTooltip(tipHtml, e.clientX, e.clientY);
            });
            dot.addEventListener('mouseleave', () => {
                dot.setAttribute('r', '5');
                hideTooltip();
            });
            svg.appendChild(dot);

            const label = document.createElementNS(ns, 'text');
            label.setAttribute('x', pt.x);
            label.setAttribute('y', '196');
            label.setAttribute('text-anchor', 'middle');
            label.setAttribute('fill', 'var(--text-muted)');
            label.setAttribute('font-size', '9');
            label.textContent = pt.label;
            svg.appendChild(label);
        });

        leftSvgBox.appendChild(svg);
    }

    function renderRightChart(barsData) {
        rightSvgBox.innerHTML = '';
        const ns = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('class', 'chart-svg');
        svg.setAttribute('viewBox', '0 0 210 205');

        const defs = document.createElementNS(ns, 'defs');
        defs.innerHTML = `
            <linearGradient id="chartBarGrad" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stop-color="#6366F1" stop-opacity="0.5" />
                <stop offset="55%" stop-color="#8B5CF6" stop-opacity="0.85" />
                <stop offset="100%" stop-color="#22D3EE" />
            </linearGradient>
        `;
        svg.appendChild(defs);

        const barWidth = 28;
        const gap = 16;
        const startX = 22;

        barsData.forEach((bar, idx) => {
            const x = startX + idx * (barWidth + gap);
            const height = Math.max(4, Math.min(140, bar.val));
            const y = 175 - height;

            const rect = document.createElementNS(ns, 'rect');
            rect.setAttribute('x', x);
            rect.setAttribute('y', y);
            rect.setAttribute('width', barWidth);
            rect.setAttribute('height', height);
            rect.setAttribute('fill', 'url(#chartBarGrad)');
            rect.setAttribute('rx', '5');
            rect.setAttribute('class', 'chart-bar-animated');
            rect.style.animationDelay = `${idx * 65}ms`;
            rect.style.cursor = 'pointer';

            const tipHtml = `<strong>${bar.label}</strong><br>Value: ${bar.display}`;
            rect.addEventListener('mouseenter', (e) => {
                rect.setAttribute('fill', '#22D3EE');
                showTooltip(tipHtml, e.clientX, e.clientY);
            });
            rect.addEventListener('mousemove', (e) => {
                showTooltip(tipHtml, e.clientX, e.clientY);
            });
            rect.addEventListener('mouseleave', () => {
                rect.setAttribute('fill', 'url(#chartBarGrad)');
                hideTooltip();
            });
            svg.appendChild(rect);

            const valText = document.createElementNS(ns, 'text');
            valText.setAttribute('x', x + barWidth / 2);
            valText.setAttribute('y', y - 6);
            valText.setAttribute('text-anchor', 'middle');
            valText.setAttribute('fill', 'var(--cyan)');
            valText.setAttribute('font-size', '8.5');
            valText.setAttribute('font-weight', '700');
            valText.textContent = bar.display;
            svg.appendChild(valText);

            const label = document.createElementNS(ns, 'text');
            label.setAttribute('x', x + barWidth / 2);
            label.setAttribute('y', '194');
            label.setAttribute('text-anchor', 'middle');
            label.setAttribute('fill', 'var(--text-muted)');
            label.setAttribute('font-size', '7.5');
            const cleanLabel = bar.label.length > 9 ? bar.label.substring(0, 8) + '..' : bar.label;
            label.textContent = cleanLabel;
            svg.appendChild(label);
        });

        rightSvgBox.appendChild(svg);
    }

    document.querySelectorAll('.btn-preview-trigger').forEach((trigger) => {
        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            const pId = trigger.getAttribute('data-project-id');
            openSimulator(pId, trigger);
        });
    });

    // ------------------------------------------
    // 8. RESUME VIEW + DOWNLOAD & COPY EMAIL
    // ------------------------------------------
    document.querySelectorAll('.js-resume-action').forEach((link) => {
        link.addEventListener('click', () => {
            const fileUrl = link.getAttribute('href') || 'assets/resume.pdf';
            const fileName = link.getAttribute('data-resume-download') || 'Lenin_Prathap_Pandian_Resume.pdf';
            const dl = document.createElement('a');
            dl.href = fileUrl;
            dl.download = fileName;
            dl.style.display = 'none';
            document.body.appendChild(dl);
            dl.click();
            document.body.removeChild(dl);
        });
    });

    const copyEmailBtn = document.getElementById('copy-email-btn');
    if (copyEmailBtn) {
        const copyLabel = copyEmailBtn.querySelector('.copy-label');
        copyEmailBtn.addEventListener('click', async () => {
            const email = copyEmailBtn.getAttribute('data-email') || 'leninthangrajpandian@gmail.com';
            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    await navigator.clipboard.writeText(email);
                } else {
                    const tempInput = document.createElement('input');
                    tempInput.value = email;
                    document.body.appendChild(tempInput);
                    tempInput.select();
                    document.execCommand('copy');
                    document.body.removeChild(tempInput);
                }
                copyEmailBtn.classList.add('copied');
                if (copyLabel) copyLabel.textContent = 'Copied!';
                setTimeout(() => {
                    copyEmailBtn.classList.remove('copied');
                    if (copyLabel) copyLabel.textContent = 'Copy Email';
                }, 2000);
            } catch (err) {
                if (copyLabel) copyLabel.textContent = 'Copy failed';
            }
        });
    }

    // ------------------------------------------
    // 9. SCROLL REVEAL ANIMATIONS (STAGGERED)
    // ------------------------------------------
    const revealTargets = document.querySelectorAll(
        'section:not(#hero), .skill-category, .project-card, .cert-item, .timeline-item, .highlight-card'
    );

    if (!prefersReducedMotion && 'IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('revealed');
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.08,
                rootMargin: '0px 0px -36px 0px'
            }
        );

        revealTargets.forEach((el, idx) => {
            el.classList.add('reveal-init');
            if (!el.matches('section')) {
                el.style.transitionDelay = `${(idx % 4) * 65}ms`;
            }
            revealObserver.observe(el);
        });
    }
});
