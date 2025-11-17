// 스크롤 투 탑 기능 //
class ScrollToTop {
  constructor() {
    this.scrollBtn = document.getElementById('scrollToTopBtn');
    this.scrollProgress = document.getElementById('scrollProgress');
    this.scrollIndicator = document.getElementById('scrollIndicator');
    this.scrollDots = document.querySelectorAll('.scroll-dot');

    this.isScrolling = false;
    this.throttleTimer = null;

    // 꼬망세 섹션들 자동 감지
    this.sections = this.findSections();

    this.init();
  }

  init() {
    if (!this.scrollBtn) {
      console.warn('스크롤 투 탑 버튼을 찾을 수 없습니다.');
      return;
    }

    // 스크롤 이벤트 (쓰로틀링 적용)
    window.addEventListener('scroll', () => {
      if (this.throttleTimer) return;

      this.throttleTimer = setTimeout(() => {
        this.handleScroll();
        this.throttleTimer = null;
      }, 16); // 60fps
    });

    // 맨 위로 버튼 클릭
    this.scrollBtn.addEventListener('click', (e) => {
      e.preventDefault();
      this.scrollToTop();
    });

    // 미니맵 도트 클릭 (있는 경우)
    if (this.scrollDots.length > 0) {
      this.scrollDots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
          this.scrollToSection(index);
        });
      });
    }

    // 부드러운 스크롤 설정
    this.enableSmoothScroll();

    // 초기 상태 설정
    this.handleScroll();

    console.log('스크롤 투 탑 기능이 초기화되었습니다.');
  }

  findSections() {
    // 꼬망세 페이지의 주요 섹션들 자동 감지
    const sectionSelectors = [
      '.hero',
      '.section01',
      '.s02',
      '.section03',
      '.section04',
      '.special-days',
      '.section05',
      'section',
      '.main-section',
      '[id^="section"]'
    ];

    const foundSections = [];
    sectionSelectors.forEach(selector => {
      const elements = document.querySelectorAll(selector);
      elements.forEach(el => {
        if (!foundSections.includes(el)) {
          foundSections.push(el);
        }
      });
    });

    return foundSections;
  }

  handleScroll() {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;

    // 맨 위로 버튼 표시/숨김 (200px 스크롤 후 표시)
    this.toggleScrollButton(scrollTop);

    // 진행바 업데이트 (있는 경우)
    if (this.scrollProgress) {
      this.updateProgressBar(scrollTop, scrollHeight);
    }

    // 미니맵 업데이트 (있는 경우)
    if (this.scrollIndicator && this.sections.length > 0) {
      this.updateScrollIndicator();
    }
  }

  toggleScrollButton(scrollTop) {
    if (scrollTop > 200) {
      this.scrollBtn.classList.add('visible');
    } else {
      this.scrollBtn.classList.remove('visible');
    }
  }

  updateProgressBar(scrollTop, scrollHeight) {
    const scrollPercentage = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
    this.scrollProgress.style.width = `${Math.min(100, Math.max(0, scrollPercentage))}%`;
  }

  updateScrollIndicator() {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const windowHeight = window.innerHeight;
    const halfWindow = windowHeight / 2;

    this.sections.forEach((section, index) => {
      const rect = section.getBoundingClientRect();
      const dot = this.scrollDots[index];

      if (!dot) return;

      // 섹션이 화면 중앙 근처에 있으면 활성화
      if (rect.top <= halfWindow && rect.bottom >= halfWindow) {
        this.scrollDots.forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
      }
    });
  }

  scrollToTop() {
    if (this.isScrolling) return;

    this.isScrolling = true;

    // 버튼에 클릭 효과
    this.scrollBtn.style.transform = 'scale(0.9)';
    setTimeout(() => {
      this.scrollBtn.style.transform = '';
    }, 150);

    // 부드러운 스크롤이 지원되는 경우
    if ('scrollBehavior' in document.documentElement.style) {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });

      // 스크롤 완료 대기
      this.waitForScrollComplete();
    } else {
      // 구형 브라우저용 애니메이션 스크롤
      this.animateScroll();
    }
  }

  waitForScrollComplete() {
    let lastScrollTop = window.pageYOffset;
    let stableCount = 0;

    const checkComplete = () => {
      const currentScrollTop = window.pageYOffset;

      if (Math.abs(currentScrollTop - lastScrollTop) < 1) {
        stableCount++;
        if (stableCount >= 3 || currentScrollTop === 0) {
          this.isScrolling = false;
          return;
        }
      } else {
        stableCount = 0;
      }

      lastScrollTop = currentScrollTop;

      if (this.isScrolling) {
        requestAnimationFrame(checkComplete);
      }
    };

    requestAnimationFrame(checkComplete);
  }

  animateScroll() {
    const startPosition = window.pageYOffset;
    const startTime = performance.now();
    const duration = 800;

    const animation = (currentTime) => {
      const timeElapsed = currentTime - startTime;
      const progress = Math.min(timeElapsed / duration, 1);

      // easeInOutCubic 이징 함수
      const ease = progress < 0.5
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;

      const currentPosition = startPosition * (1 - ease);
      window.scrollTo(0, currentPosition);

      if (progress < 1) {
        requestAnimationFrame(animation);
      } else {
        this.isScrolling = false;
      }
    };

    requestAnimationFrame(animation);
  }

  scrollToSection(index) {
    if (this.isScrolling || !this.sections[index]) return;

    this.isScrolling = true;

    const targetSection = this.sections[index];
    const headerHeight = this.getHeaderHeight();
    const targetPosition = targetSection.offsetTop - headerHeight;

    if ('scrollBehavior' in document.documentElement.style) {
      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
      });

      this.waitForScrollComplete();
    } else {
      this.animateScrollToPosition(targetPosition);
    }
  }

  animateScrollToPosition(targetPosition) {
    const startPosition = window.pageYOffset;
    const distance = targetPosition - startPosition;
    const startTime = performance.now();
    const duration = 800;

    const animation = (currentTime) => {
      const timeElapsed = currentTime - startTime;
      const progress = Math.min(timeElapsed / duration, 1);

      const ease = progress < 0.5
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;

      const currentPosition = startPosition + (distance * ease);
      window.scrollTo(0, currentPosition);

      if (progress < 1) {
        requestAnimationFrame(animation);
      } else {
        this.isScrolling = false;
      }
    };

    requestAnimationFrame(animation);
  }

  getHeaderHeight() {
    // 꼬망세 헤더 높이 자동 감지
    const header = document.querySelector('header');
    return header ? header.offsetHeight : 0;
  }

  enableSmoothScroll() {
    // CSS에서 smooth scroll 활성화
    if ('scrollBehavior' in document.documentElement.style) {
      document.documentElement.style.scrollBehavior = 'smooth';
    }
  }

  // 외부에서 호출 가능한 메서드들
  show() {
    this.scrollBtn.classList.add('visible');
  }

  hide() {
    this.scrollBtn.classList.remove('visible');
  }

  destroy() {
    if (this.throttleTimer) {
      clearTimeout(this.throttleTimer);
    }

    // 이벤트 리스너 제거
    window.removeEventListener('scroll', this.handleScroll);
    this.scrollBtn.removeEventListener('click', this.scrollToTop);

    console.log('스크롤 투 탑 기능이 해제되었습니다.');
  }
}

// ==========================================
// 키보드 단축키 지원
// ==========================================
class KeyboardShortcuts {
  constructor(scrollController) {
    this.scrollController = scrollController;
    this.init();
  }

  init() {
    document.addEventListener('keydown', (e) => {
      // Ctrl/Cmd + Home: 맨 위로
      if ((e.ctrlKey || e.metaKey) && e.key === 'Home') {
        e.preventDefault();
        this.scrollController.scrollToTop();
      }

      // Ctrl/Cmd + End: 맨 아래로
      if ((e.ctrlKey || e.metaKey) && e.key === 'End') {
        e.preventDefault();
        window.scrollTo({
          top: document.documentElement.scrollHeight,
          behavior: 'smooth'
        });
      }

      // 숫자키로 섹션 이동 (Ctrl/Cmd + 1~9)
      if ((e.ctrlKey || e.metaKey) && e.key >= '1' && e.key <= '9') {
        e.preventDefault();
        const sectionIndex = parseInt(e.key) - 1;
        this.scrollController.scrollToSection(sectionIndex);
      }
    });
  }
}

// ==========================================
// 초기화 및 전역 변수
// ==========================================
let scrollToTopController;
let keyboardShortcuts;

// DOM 로드 완료 후 초기화
document.addEventListener('DOMContentLoaded', () => {
  // 스크롤 투 탑 컨트롤러 초기화
  scrollToTopController = new ScrollToTop();

  // 키보드 단축키 초기화
  keyboardShortcuts = new KeyboardShortcuts(scrollToTopController);

  // 전역에서 접근 가능하도록 설정
  window.scrollToTopController = scrollToTopController;

  console.log('스크롤 기능들이 모두 초기화되었습니다.');
});

// ==========================================
// 유틸리티 함수들 (전역)
// ==========================================

// 맨 위로 스크롤 (외부에서 호출 가능)
function scrollToTop() {
  if (scrollToTopController) {
    scrollToTopController.scrollToTop();
  }
}

// 특정 섹션으로 스크롤
function scrollToSection(index) {
  if (scrollToTopController) {
    scrollToTopController.scrollToSection(index);
  }
}

// 스크롤 투 탑 버튼 강제 표시
function showScrollButton() {
  if (scrollToTopController) {
    scrollToTopController.show();
  }
}

// 스크롤 투 탑 버튼 숨기기
function hideScrollButton() {
  if (scrollToTopController) {
    scrollToTopController.hide();
  }
}

// ==========================================
// 페이지 언로드시 정리
// ==========================================
window.addEventListener('beforeunload', () => {
  if (scrollToTopController) {
    scrollToTopController.destroy();
  }
});

// ==========================================
// 디버깅 함수 (콘솔에서 사용)
// ==========================================
function debugScrollInfo() {
  if (!scrollToTopController) {
    console.log('스크롤 컨트롤러가 초기화되지 않았습니다.');
    return;
  }

  console.log('=== 스크롤 디버그 정보 ===');
  console.log('현재 스크롤 위치:', window.pageYOffset);
  console.log('페이지 높이:', document.documentElement.scrollHeight);
  console.log('화면 높이:', window.innerHeight);
  console.log('감지된 섹션 수:', scrollToTopController.sections.length);
  console.log('스크롤 중인가?', scrollToTopController.isScrolling);
  console.log('버튼 표시 중인가?', scrollToTopController.scrollBtn.classList.contains('visible'));
  console.log('========================');
}

// 전역 함수로 등록
window.scrollToTop = scrollToTop;
window.scrollToSection = scrollToSection;
window.showScrollButton = showScrollButton;
window.hideScrollButton = hideScrollButton;
window.debugScrollInfo = debugScrollInfo;