// Quick Menu 사이드바 기능

class QuickMenuSidebar {
  constructor() {
    this.sidebar = document.getElementById('sidebar');
    this.overlay = document.getElementById('sidebarOverlay');
    this.quickMenuBtn = document.getElementById('quickMenuBtn');
    this.closeBtn = document.getElementById('closeBtn');
    
    this.init();
  }

  init() {
    if (!this.sidebar || !this.quickMenuBtn) return;

    // Quick Menu 버튼 클릭
    this.quickMenuBtn.addEventListener('click', () => {
      this.openSidebar();
    });

    // 닫기 버튼 클릭
    if (this.closeBtn) {
      this.closeBtn.addEventListener('click', () => {
        this.closeSidebar();
      });
    }

    // 오버레이 클릭
    if (this.overlay) {
      this.overlay.addEventListener('click', () => {
        this.closeSidebar();
      });
    }

    // ESC 키로 닫기
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.sidebar.classList.contains('active')) {
        this.closeSidebar();
      }
    });

    // 메뉴 링크 클릭 애니메이션
    this.addMenuAnimation();
  }

  openSidebar() {
    this.sidebar.classList.add('active');
    if (this.overlay) {
      this.overlay.classList.add('active');
    }
    document.body.style.overflow = 'hidden'; // 스크롤 방지
    
    // 퀵 메뉴 버튼 회전 효과
    this.quickMenuBtn.style.transform = 'rotate(180deg)';
  }

  closeSidebar() {
    this.sidebar.classList.remove('active');
    if (this.overlay) {
      this.overlay.classList.remove('active');
    }
    document.body.style.overflow = 'auto'; // 스크롤 복구
    
    // 퀵 메뉴 버튼 원래 상태
    this.quickMenuBtn.style.transform = 'rotate(0deg)';
  }

  addMenuAnimation() {
    const menuLinks = document.querySelectorAll('.menu-link');
    
    menuLinks.forEach(link => {
      link.addEventListener('click', function(e) {
        // 클릭 효과
        this.style.transform = 'scale(0.95)';
        setTimeout(() => {
          this.style.transform = 'translateX(5px)';
        }, 150);
      });

      // 호버 사운드 효과 (선택적)
      link.addEventListener('mouseenter', function() {
        this.style.transition = 'all 0.2s ease';
      });
    });

    // 특별 버튼 애니메이션
    const specialBtn = document.querySelector('.special-btn');
    if (specialBtn) {
      specialBtn.addEventListener('click', function() {
        this.style.transform = 'scale(0.95) rotate(5deg)';
        setTimeout(() => {
          this.style.transform = 'scale(1.05)';
        }, 150);
        setTimeout(() => {
          this.style.transform = 'scale(1)';
        }, 300);
      });
    }
  }

  // 사이드바가 열린 상태인지 확인
  isOpen() {
    return this.sidebar.classList.contains('active');
  }

  // 토글 기능
  toggle() {
    if (this.isOpen()) {
      this.closeSidebar();
    } else {
      this.openSidebar();
    }
  }
}

// 전역 함수 및 초기화

let quickMenuSidebar;

// 페이지 로드 후 초기화
document.addEventListener('DOMContentLoaded', () => {
  quickMenuSidebar = new QuickMenuSidebar();
  
  // 전역에서 접근 가능하도록 설정
  window.quickMenuSidebar = quickMenuSidebar;
});

// 브라우저 뒤로가기/앞으로가기 시 사이드바 닫기
window.addEventListener('pageshow', () => {
  if (quickMenuSidebar && quickMenuSidebar.isOpen()) {
    quickMenuSidebar.closeSidebar();
  }
});

// 창 크기 변경 시 모바일에서 사이드바 조정
window.addEventListener('resize', () => {
  if (window.innerWidth <= 768 && quickMenuSidebar && quickMenuSidebar.isOpen()) {
    // 모바일에서는 사이드바를 좀 더 넓게
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
      sidebar.style.width = '90vw';
    }
  }
});

// 추가 유틸리티 함수들

// 메뉴 아이템 동적 추가 함수
function addMenuItem(sectionClass, iconEmoji, text, href = '#') {
  const section = document.querySelector(`.${sectionClass} .menu-list`);
  if (section) {
    const menuItem = document.createElement('li');
    menuItem.className = 'menu-item';
    menuItem.innerHTML = `
      <a href="${href}" class="menu-link">
        <span class="menu-icon">${iconEmoji}</span>
        ${text}
      </a>
    `;
    section.appendChild(menuItem);
    
    // 새로 추가된 아이템에도 애니메이션 적용
    const newLink = menuItem.querySelector('.menu-link');
    newLink.addEventListener('click', function(e) {
      this.style.transform = 'scale(0.95)';
      setTimeout(() => {
        this.style.transform = 'translateX(5px)';
      }, 150);
    });
  }
}

// 특별 메뉴 내용 업데이트 함수
function updateSpecialMenu(title, description, buttonText) {
  const specialMenu = document.querySelector('.special-menu');
  if (specialMenu) {
    specialMenu.querySelector('h3').textContent = title;
    specialMenu.querySelector('p').textContent = description;
    specialMenu.querySelector('.special-btn').textContent = buttonText;
  }
}