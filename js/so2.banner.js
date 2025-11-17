// 배너 슬라이드 기능

class BannerSlider {
  constructor() {
    this.currentSlide = 0;
    this.totalSlides = 4;
    this.slideWrapper = document.querySelector('.slide-wrapper');
    this.indicators = document.querySelectorAll('.indicator');
    this.autoSlideInterval = null;
    
    this.init();
  }
  
  init() {
    if (!this.slideWrapper) return;
    
    // 인디케이터 클릭 이벤트
    this.indicators.forEach((indicator, index) => {
      indicator.addEventListener('click', () => {
        this.goToSlide(index);
      });
    });
    
    // 자동 슬라이드 시작
    this.startAutoSlide();
    
    // 마우스 오버 시 자동 슬라이드 정지
    const slideContainer = document.querySelector('.slide-container');
    if (slideContainer) {
      slideContainer.addEventListener('mouseenter', () => {
        this.stopAutoSlide();
      });
      
      slideContainer.addEventListener('mouseleave', () => {
        this.startAutoSlide();
      });
    }
    
    // 터치/스와이프 지원 (모바일)
    this.addTouchSupport();
  }
  
  goToSlide(index) {
    this.currentSlide = index;
    this.updateSlide();
    this.updateIndicators();
  }
  
  nextSlide() {
    this.currentSlide = (this.currentSlide + 1) % this.totalSlides;
    this.updateSlide();
    this.updateIndicators();
  }
  
  prevSlide() {
    this.currentSlide = this.currentSlide === 0 ? this.totalSlides - 1 : this.currentSlide - 1;
    this.updateSlide();
    this.updateIndicators();
  }
  
  updateSlide() {
    const translateX = -this.currentSlide * 100;
    this.slideWrapper.style.transform = `translateX(${translateX}%)`;
  }
  
  updateIndicators() {
    this.indicators.forEach((indicator, index) => {
      indicator.classList.toggle('active', index === this.currentSlide);
    });
  }
  
  startAutoSlide() {
    this.stopAutoSlide();
    this.autoSlideInterval = setInterval(() => {
      this.nextSlide();
    }, 4000);
  }
  
  stopAutoSlide() {
    if (this.autoSlideInterval) {
      clearInterval(this.autoSlideInterval);
      this.autoSlideInterval = null;
    }
  }
  
  // 터치/스와이프 지원
  addTouchSupport() {
    const slideContainer = document.querySelector('.slide-container');
    if (!slideContainer) return;
    
    let startX = 0;
    let endX = 0;
    let threshold = 50; // 스와이프 인식 최소 거리
    
    slideContainer.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
    });
    
    slideContainer.addEventListener('touchend', (e) => {
      endX = e.changedTouches[0].clientX;
      this.handleSwipe();
    });
    
    // 마우스 드래그 지원 (데스크톱)
    slideContainer.addEventListener('mousedown', (e) => {
      startX = e.clientX;
      slideContainer.style.cursor = 'grabbing';
    });
    
    slideContainer.addEventListener('mouseup', (e) => {
      endX = e.clientX;
      slideContainer.style.cursor = 'grab';
      this.handleSwipe();
    });
  }
  
  handleSwipe() {
    const difference = startX - endX;
    const threshold = 50;
    
    if (Math.abs(difference) > threshold) {
      if (difference > 0) {
        // 왼쪽으로 스와이프 -> 다음 슬라이드
        this.nextSlide();
      } else {
        // 오른쪽으로 스와이프 -> 이전 슬라이드
        this.prevSlide();
      }
    }
  }
}

// 동영상 플레이어 기능

class VideoPlayer {
  constructor() {
    this.init();
  }
  
  init() {
    const videoLink = document.querySelector('.s02__tv');
    if (!videoLink) return;
    
    // 동영상 클릭 시 새 창에서 열기
    videoLink.addEventListener('click', (e) => {
      e.preventDefault();
      const url = videoLink.href;
      
      // 유튜브 링크인 경우 embed 형식으로 변환
      if (url.includes('youtube.com') || url.includes('youtu.be')) {
        this.openYouTubeVideo(url);
      } else {
        window.open(url, '_blank', 'width=800,height=600');
      }
    });
    
    // 플레이 버튼 호버 효과
    const playButton = document.querySelector('.s02__play');
    if (playButton) {
      videoLink.addEventListener('mouseenter', () => {
        playButton.style.transform = 'translate(-50%, -50%) scale(1.1) rotate(5deg)';
      });
      
      videoLink.addEventListener('mouseleave', () => {
        playButton.style.transform = 'translate(-50%, -50%) scale(1)';
      });
    }
  }
  
  openYouTubeVideo(url) {
    // 유튜브 URL에서 비디오 ID 추출
    let videoId = '';
    
    if (url.includes('youtube.com/watch?v=')) {
      videoId = url.split('v=')[1].split('&')[0];
    } else if (url.includes('youtu.be/')) {
      videoId = url.split('youtu.be/')[1].split('?')[0];
    }
    
    if (videoId) {
      const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
      window.open(embedUrl, '_blank', 'width=800,height=600');
    } else {
      window.open(url, '_blank');
    }
  }
}

// 페이지 로드 시 초기화

document.addEventListener('DOMContentLoaded', () => {
  // 슬라이더 초기화
  new BannerSlider();
  
  // 비디오 플레이어 초기화
  new VideoPlayer();
});

// 전역 함수 (기존 HTML에서 사용하는 경우)

// 기존 nextSlide 함수 호환성
function nextSlide(event) {
  if (event) event.preventDefault();
  if (window.bannerSlider) {
    window.bannerSlider.nextSlide();
  }
}

// 기존 goToSlide 함수 호환성  
function goToSlide(index) {
  if (window.bannerSlider) {
    window.bannerSlider.goToSlide(index);
  }
}

// 브라우저 뒤로가기/앞으로가기 처리
window.addEventListener('pageshow', () => {
  // 페이지가 캐시에서 로드될 때 슬라이더 재시작
  if (window.bannerSlider) {
    window.bannerSlider.startAutoSlide();
  }
});