// 팝업 제어 //

class PopupController {
  constructor() {
    this.overlay = document.querySelector('.popup-overlay');
    this.popup = document.querySelector('.popup');
    this.closeBtn = document.querySelector('.popup__close-x');
    this.dontShowCheckbox = document.getElementById('dontShow');
    this.closeBtns = document.querySelectorAll('[data-action="close"]');
    this.goBtn = document.querySelector('[data-action="go"]');
    this.isVisible = false;
    
    this.init();
  }

  init() {
    if (!this.overlay || !this.popup) {
      console.error('팝업 요소를 찾을 수 없습니다. HTML을 확인해주세요.');
      return;
    }

    // 닫기 버튼 이벤트 (X 버튼)
    if (this.closeBtn) {
      this.closeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.hide();
      });
    }

    // 닫기 버튼들 이벤트 (data-action="close")
    this.closeBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        this.hide();
      });
    });

    // 자세히 보기 버튼 (data-action="go")
    if (this.goBtn) {
      this.goBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.goToDetailPage();
      });
    }

    // 오버레이 클릭시 팝업 닫기
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) {
        this.hide();
      }
    });

    // 팝업 영역 클릭시 닫히지 않도록
    this.popup.addEventListener('click', (e) => {
      e.stopPropagation();
    });

    // ESC 키로 팝업 닫기
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isVisible) {
        this.hide();
      }
    });

    // "오늘 하루 보지 않기" 체크박스 처리
    if (this.dontShowCheckbox) {
      this.dontShowCheckbox.addEventListener('change', () => {
        if (this.dontShowCheckbox.checked) {
          localStorage.setItem('hidePopupToday', new Date().toDateString());
        } else {
          localStorage.removeItem('hidePopupToday');
        }
      });
    }

    // 페이지 로드시 자동으로 팝업 표시 (선택적)
    this.checkAutoShow();

    console.log('팝업 컨트롤러가 초기화되었습니다.');
  }

  show() {
    // 오늘 하루 보지 않기가 설정되어 있는지 확인
    const hideToday = localStorage.getItem('hidePopupToday');
    if (hideToday === new Date().toDateString()) {
      console.log('오늘은 팝업을 표시하지 않습니다.');
      return false;
    }

    // 이미 보이는 상태라면 중복 실행 방지
    if (this.isVisible) return false;

    this.isVisible = true;

    // display: none을 해제하고 flex로 변경
    this.overlay.style.display = 'block';
    this.popup.style.display = 'flex';
    
    // 접근성 속성 업데이트
    this.overlay.setAttribute('aria-hidden', 'false');
    this.popup.setAttribute('aria-hidden', 'false');
    
    // 스크롤 방지 (배경 스크롤 막기)
    document.body.style.overflow = 'hidden';
    
    // 포커스를 팝업으로 이동
    this.popup.focus();
    
    console.log('팝업이 표시되었습니다.');
    return true;
  }

  hide() {
    if (!this.isVisible) return false;

    this.isVisible = false;
    
    // display를 다시 none으로 설정
    this.overlay.style.display = 'none';
    this.popup.style.display = 'none';
    
    // 접근성 속성 업데이트
    this.overlay.setAttribute('aria-hidden', 'true');
    this.popup.setAttribute('aria-hidden', 'true');
    
    // 스크롤 복구
    document.body.style.overflow = 'auto';
    
    console.log('팝업이 닫혔습니다.');
    return true;
  }

  toggle() {
    return this.isVisible ? this.hide() : this.show();
  }

  checkAutoShow() {
    setTimeout(() => {
      this.show();
    }, 0);
  }

  goToDetailPage() {
    // "자세히 보기" 버튼 클릭시 실행
    const popupLink = document.getElementById('popupLink');
    
    if (popupLink && popupLink.href && popupLink.href !== '#' && !popupLink.href.includes('file://')) {
      window.open(popupLink.href, '_blank');
    } else {
      // 기본 동작: 알림 또는 다른 페이지로 이동
      alert('자세한 내용을 확인하세요!');
      // 또는 특정 페이지로 이동
      // window.location.href = '/detail-page';
    }
    
    this.hide();
  }

  // 팝업 상태 확인 (디버깅용)
  getStatus() {
    return {
      isVisible: this.isVisible,
      overlayDisplay: this.overlay ? this.overlay.style.display : 'null',
      popupDisplay: this.popup ? this.popup.style.display : 'null',
      overlayComputed: this.overlay ? window.getComputedStyle(this.overlay).display : 'null',
      popupComputed: this.popup ? window.getComputedStyle(this.popup).display : 'null'
    };
  }
}

// ==========================================
// 전역 변수 및 초기화
// ==========================================

let popupController;

// DOM이 로드되면 팝업 컨트롤러 초기화
document.addEventListener('DOMContentLoaded', () => {
  // 팝업 HTML이 존재하는지 확인
  const overlay = document.querySelector('.popup-overlay');
  const popup = document.querySelector('.popup');
  
  if (!overlay || !popup) {
    console.warn('팝업 HTML 요소가 없습니다. HTML에 팝업 구조를 추가해주세요.');
    return;
  }

  // 컨트롤러 초기화
  popupController = new PopupController();
  
  // 전역에서 접근 가능하도록 설정 (디버깅용)
  window.popupController = popupController;
  
  console.log('페이지가 로드되었습니다. 팝업 준비 완료.');
});

// ==========================================
// 전역 함수들 (HTML에서 직접 호출 가능)
// ==========================================

function showPopup() {
  if (popupController) {
    return popupController.show();
  } else {
    console.error('팝업 컨트롤러가 초기화되지 않았습니다.');
    return false;
  }
}

function hidePopup() {
  if (popupController) {
    return popupController.hide();
  } else {
    console.error('팝업 컨트롤러가 초기화되지 않았습니다.');
    return false;
  }
}

function togglePopup() {
  if (popupController) {
    return popupController.toggle();
  } else {
    console.error('팝업 컨트롤러가 초기화되지 않았습니다.');
    return false;
  }
}

// ==========================================
// 디버깅 함수들 (콘솔에서 사용)
// ==========================================

// 팝업 강제 표시 (CSS 스타일을 직접 조작)
function forceShowPopup() {
  const overlay = document.querySelector('.popup-overlay');
  const popup = document.querySelector('.popup');
  
  if (!overlay || !popup) {
    console.error('팝업 요소를 찾을 수 없습니다.');
    return false;
  }

  // CSS를 강제로 오버라이드
  overlay.style.cssText = `
    position: fixed !important;
    inset: 0 !important;
    background: rgba(0, 0, 0, 0.45) !important;
    display: block !important;
    z-index: 99999 !important;
  `;
  
  popup.style.cssText = `
    position: fixed !important;
    inset: 0 !important;
    padding: 24px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    z-index: 100000 !important;
  `;

  console.log('팝업을 강제로 표시했습니다!');
  return true;
}

// 팝업 상태 디버그 정보 출력
function debugPopup() {
  const overlay = document.querySelector('.popup-overlay');
  const popup = document.querySelector('.popup');
  
  if (!overlay || !popup) {
    console.error('팝업 요소를 찾을 수 없습니다.');
    return;
  }

  const overlayStyles = window.getComputedStyle(overlay);
  const popupStyles = window.getComputedStyle(popup);
  
  console.log('=== 팝업 디버그 정보 ===');
  console.log('오버레이:', {
    element: overlay,
    display: overlayStyles.display,
    position: overlayStyles.position,
    zIndex: overlayStyles.zIndex,
    visibility: overlayStyles.visibility,
    opacity: overlayStyles.opacity,
    inlineStyle: overlay.style.cssText || '(없음)'
  });
  
  console.log('팝업:', {
    element: popup,
    display: popupStyles.display,
    position: popupStyles.position,
    zIndex: popupStyles.zIndex,
    visibility: popupStyles.visibility,
    opacity: popupStyles.opacity,
    inlineStyle: popup.style.cssText || '(없음)'
  });

  if (popupController) {
    console.log('컨트롤러 상태:', popupController.getStatus());
  }

  console.log('========================');
}

// 로컬스토리지 팝업 설정 초기화
function resetPopupSettings() {
  localStorage.removeItem('hidePopupToday');
  console.log('팝업 설정이 초기화되었습니다.');
}

// 전역 함수로 등록 (콘솔에서 사용 가능)
window.forceShowPopup = forceShowPopup;
window.debugPopup = debugPopup;
window.resetPopupSettings = resetPopupSettings;

// ==========================================
// 페이지 언로드시 정리
// ==========================================

window.addEventListener('beforeunload', () => {
  if (popupController && popupController.isVisible) {
    document.body.style.overflow = 'auto';
  }
});