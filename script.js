// ===== NALLO Landing Page Scripts =====

// ===== Supabase Configuration =====
// ⚠️ TODO: Replace with your actual Supabase project credentials
const SUPABASE_URL = 'https://lqlxozsswmuocoiplehr.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_K-LhyBG5-GS7-l8dGDAb9A_wG30TS0-';

document.addEventListener('DOMContentLoaded', () => {
    // ===== Initialize Supabase =====
    let supabase = null;
    if (typeof window.supabase !== 'undefined') {
        supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    }

    // ===== Navigation scroll effect =====
    const nav = document.getElementById('nav');

    const handleNavScroll = () => {
        if (window.scrollY > 60) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }
    };

    window.addEventListener('scroll', handleNavScroll, { passive: true });
    handleNavScroll();

    // ===== Toss-style Scroll Reveal Animation =====
    const scrollRevealElements = document.querySelectorAll('.scroll-reveal');

    const scrollRevealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = entry.target.dataset.delay || 0;
                setTimeout(() => {
                    entry.target.classList.add('revealed');
                }, parseFloat(delay) * 1000);
                scrollRevealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -60px 0px'
    });

    scrollRevealElements.forEach(el => scrollRevealObserver.observe(el));

    // ===== Push notification scroll animation =====
    const pushObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const cards = entry.target.querySelectorAll('.push-card');
                cards.forEach(card => card.classList.add('visible'));
            }
        });
    }, {
        threshold: 0.2,
        rootMargin: '0px 0px -60px 0px'
    });

    const pushSection = document.getElementById('section-push');
    if (pushSection) {
        pushObserver.observe(pushSection);
    }

    // ===== Parallax effect on hero image =====
    const heroImage = document.querySelector('.hero-phone-img');
    if (heroImage) {
        window.addEventListener('scroll', () => {
            const scrollY = window.scrollY;
            const heroHeight = document.querySelector('.hero').offsetHeight;
            if (scrollY < heroHeight) {
                const progress = scrollY / heroHeight;
                heroImage.style.transform = `perspective(1000px) rotateY(${-3 + progress * 3}deg) rotateX(${2 - progress * 2}deg) translateY(${progress * 20}px)`;
            }
        }, { passive: true });
    }

    // ===== Waitlist Modal =====
    const modalOverlay = document.getElementById('modal-overlay');
    const modal = document.getElementById('modal');
    const modalClose = document.getElementById('modal-close');
    const modalForm = document.getElementById('modal-form');
    const modalSuccess = document.getElementById('modal-success');
    const phoneInput = document.getElementById('phone-input');
    const modalError = document.getElementById('modal-error');
    const modalSubmit = document.getElementById('modal-submit');

    // Open modal
    const openModal = () => {
        modalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        // Reset to form state
        modalForm.style.display = 'block';
        modalSuccess.style.display = 'none';
        phoneInput.value = '';
        modalError.textContent = '';
        modalSubmit.disabled = false;
        modalSubmit.classList.remove('loading');
        modalSubmit.innerHTML = '신청하기 <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
        setTimeout(() => phoneInput.focus(), 400);
    };

    // Close modal
    const closeModal = () => {
        modalOverlay.classList.remove('active');
        document.body.style.overflow = '';
    };

    modalClose.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modalOverlay.classList.contains('active')) closeModal();
    });

    // ===== CTA Button click handlers → open modal + GA4 tracking =====
    const ctaButtonsConfig = [
        { id: 'hero-cta-btn', label: 'hero_cta' },
        { id: 'final-cta-btn', label: 'final_cta' },
        { id: 'nav-download-btn', label: 'nav_download' }
    ];

    ctaButtonsConfig.forEach(({ id, label }) => {
        const btn = document.getElementById(id);
        if (btn) {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                // GA4 이벤트 전송
                if (typeof gtag === 'function') {
                    gtag('event', 'cta_click', {
                        event_category: 'engagement',
                        event_label: label,
                        button_id: id
                    });
                }
                openModal();
            });
        }
    });

    // ===== Phone number formatting =====
    phoneInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/[^0-9]/g, '');
        if (value.length > 11) value = value.slice(0, 11);

        // Auto-format: 010-1234-5678
        if (value.length > 7) {
            value = value.slice(0, 3) + '-' + value.slice(3, 7) + '-' + value.slice(7);
        } else if (value.length > 3) {
            value = value.slice(0, 3) + '-' + value.slice(3);
        }

        e.target.value = value;
        modalError.textContent = '';
    });

    // ===== Validate phone =====
    const validatePhone = (phone) => {
        const cleaned = phone.replace(/[^0-9]/g, '');
        return /^01[016789]\d{7,8}$/.test(cleaned);
    };

    // ===== Submit handler =====
    modalSubmit.addEventListener('click', async () => {
        const phone = phoneInput.value.trim();

        if (!phone) {
            modalError.textContent = '전화번호를 입력해주세요.';
            phoneInput.focus();
            return;
        }

        if (!validatePhone(phone)) {
            modalError.textContent = '올바른 전화번호를 입력해주세요.';
            phoneInput.focus();
            return;
        }

        const cleanedPhone = phone.replace(/[^0-9]/g, '');

        // Start loading state
        modalSubmit.disabled = true;
        modalSubmit.classList.add('loading');
        modalSubmit.innerHTML = '신청 중...';
        modalError.textContent = '';

        try {
            if (supabase) {
                // 1. Check for duplicates
                const { data: existing, error: selectError } = await supabase
                    .from('waitlist')
                    .select('phone')
                    .eq('phone', cleanedPhone)
                    .limit(1);

                if (selectError) {
                    console.error('Supabase Select Error:', selectError);
                    throw new Error('Supabase 연결 설정이나 테이블을 확인해주세요. (' + selectError.message + ')');
                }

                if (existing && existing.length > 0) {
                    // Already registered → still show success
                    showSuccess();
                    return;
                }

                // 2. Insert into Supabase waitlist table
                const { error: insertError } = await supabase
                    .from('waitlist')
                    .insert([{
                        phone: cleanedPhone,
                        created_at: new Date().toISOString(),
                        source: 'landing_page'
                    }]);

                if (insertError) {
                    console.error('Supabase Insert Error:', insertError);
                    throw new Error('데이터 저장에 실패했습니다. (' + insertError.message + ')');
                }
            } else {
                // No Supabase configured — simulate delay
                console.log('[NALLO] Waitlist signup (no Supabase):', cleanedPhone);
                console.log('💡 알림: script.js 상단에 실제 Supabase URL과 Key를 입력하면 데이터베이스에 연동됩니다.');
                await new Promise(r => setTimeout(r, 800));
            }

            // Success UI
            showSuccess();
        } catch (err) {
            console.error('Waitlist error:', err);
            modalError.textContent = err.message || '일시적 오류가 발생했어요. 설정을 확인해주세요.';

            // Reset button state
            modalSubmit.disabled = false;
            modalSubmit.classList.remove('loading');
            modalSubmit.innerHTML = '신청하기 <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
        }
    });

    // Enter key submit
    phoneInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            modalSubmit.click();
        }
    });

    // ===== Show success state =====
    function showSuccess() {
        modalForm.style.display = 'none';
        modalSuccess.style.display = 'block';
        // GA4 전환 이벤트 전송
        if (typeof gtag === 'function') {
            gtag('event', 'waitlist_submit', {
                event_category: 'conversion',
                event_label: 'phone_signup'
            });
        }
    }

    // ===== Smooth scroll to top on logo click =====
    const logo = document.querySelector('.nav-logo');
    if (logo) {
        logo.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
});
