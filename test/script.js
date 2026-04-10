document.addEventListener('DOMContentLoaded', () => {
    // 1. Sticky Navbar Effect
    const navbar = document.getElementById('navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // 2. Mobile Menu Toggle
    const mobileToggle = document.querySelector('.mobile-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (mobileToggle) {
        mobileToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            // Optional: Animate hamburger to X
            const spans = mobileToggle.querySelectorAll('span');
            navLinks.classList.contains('active') 
                ? spans[0].style.transform = 'translateY(8px) rotate(45deg)'
                : spans[0].style.transform = 'none';
        });
    }

    // 3. Scroll Reveal Animation using Intersection Observer
    const revealElements = document.querySelectorAll('.section-reveal');
    
    const revealOptions = {
        threshold: 0.15, // trigger when 15% of element is visible
        rootMargin: "0px 0px -50px 0px"
    };

    const revealObserver = new IntersectionObserver(function(entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            }
            entry.target.classList.add('active');
            observer.unobserve(entry.target); // Only animate once
        });
    }, revealOptions);

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    // 4. Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if(targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if(targetElement) {
                e.preventDefault();
                // Close mobile menu if open
                if(navLinks.classList.contains('active')) {
                    navLinks.classList.remove('active');
                }
                
                // Scroll with offset for navbar
                const navbarHeight = navbar.offsetHeight;
                const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - navbarHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // 5. Form submission dummy handler
    const contactForm = document.getElementById('contactForm');
    if(contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = contactForm.querySelector('button[type="submit"]');
            const originalText = btn.innerText;
            
            btn.innerText = '전송 중...';
            btn.style.opacity = '0.7';
            
            // Simulate API request
            setTimeout(() => {
                btn.innerText = '✅ 문의가 접수되었습니다';
                btn.style.background = '#10b981'; // Success green
                btn.style.opacity = '1';
                contactForm.reset();
                
                setTimeout(() => {
                    btn.innerText = originalText;
                    btn.style.background = ''; // Revert to primary var
                }, 3000);
            }, 1500);
        });
    }

    // 6. Service Modal Logic
    const serviceData = {
        '1': {
            title: '소프트웨어 개발',
            desc: '단순한 코딩을 넘어서, 비즈니스의 성장과 확장을 지원하는 확장성 높은 시스템을 설계합니다. 프론트엔드부터 백엔드 인프라, 그리고 유지보수까지 풀스택 서비스를 경험해보세요.',
            image: 'file:///C:/Users/com/.gemini/antigravity/brain/1067c94a-83ad-47c6-8597-d9213be69498/service_1_1775796897376.png'
        },
        '2': {
            title: '글로벌 네트워크 연동',
            desc: '높은 트래픽에도 끊김 없는 글로벌 CDN 및 클라우드 연동을 지원합니다. 전 세계 언제 어디서든 가장 빠른 응답 속도를 보장하는 맞춤형 아키텍처를 제공합니다.',
            image: 'file:///C:/Users/com/.gemini/antigravity/brain/1067c94a-83ad-47c6-8597-d9213be69498/service_2_1775796921555.png'
        },
        '3': {
            title: 'AI 및 데이터 분석',
            desc: '방대한 데이터를 가치 있는 인사이트로 변환합니다. 최신 AI/ML 알고리즘을 도입하여 타겟 고객의 행동을 분석하고 미래 유망 트렌드를 선제적으로 파악하세요.',
            image: 'file:///C:/Users/com/.gemini/antigravity/brain/1067c94a-83ad-47c6-8597-d9213be69498/service_3_1775796935458.png'
        }
    };

    const modal = document.getElementById('serviceModal');
    const modalClose = document.getElementById('modalClose');
    const modalImage = document.getElementById('modalImage');
    const modalTitle = document.getElementById('modalTitle');
    const modalDesc = document.getElementById('modalDesc');

    document.querySelectorAll('.learn-more').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const serviceId = link.getAttribute('data-service');
            if (serviceId && serviceData[serviceId]) {
                const data = serviceData[serviceId];
                modalTitle.innerText = data.title;
                modalDesc.innerText = data.desc;
                modalImage.src = data.image;
                
                // Reset animation
                const content = modal.querySelector('.modal-content');
                content.classList.remove('animate-fade-up');
                void content.offsetWidth; // trigger reflow
                content.classList.add('animate-fade-up');
                
                modal.classList.add('active');
                document.body.style.overflow = 'hidden'; // prevent background scrolling
            }
        });
    });

    const closeModal = () => {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    };

    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }

    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });
    }

    // Escape key to close modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });

});
