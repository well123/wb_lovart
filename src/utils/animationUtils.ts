// 动画工具函数
export const animationUtils: any = {
  // 缓动函数
  easing: {
    linear: (t: number) => t,
    easeInQuad: (t: number) => t * t,
    easeOutQuad: (t: number) => t * (2 - t),
    easeInOutQuad: (t: number) => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
    easeInCubic: (t: number) => t * t * t,
    easeOutCubic: (t: number) => (--t) * t * t + 1,
    easeInOutCubic: (t: number) => t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1,
    easeInElastic: (t: number) => t === 0 ? 0 : t === 1 ? 1 : -Math.pow(2, 10 * t - 10) * Math.sin((t * 10 - 10.75) * ((2 * Math.PI) / 3)),
    easeOutElastic: (t: number) => t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1,
  },

  // 动画配置
  config: {
    fast: { duration: 150, easing: 'easeOutQuad' },
    normal: { duration: 300, easing: 'easeOutCubic' },
    slow: { duration: 500, easing: 'easeOutElastic' },
  },

  // 创建动画
  animate: (from: number, to: number, duration: number, easing: keyof typeof animationUtils.easing, onUpdate: (value: number) => void) => {
    const startTime = performance.now();
    const change = to - from;
    
    const tick = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = animationUtils.easing[easing](progress);
      const currentValue = from + change * easedProgress;
      
      onUpdate(currentValue);
      
      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    };
    
    requestAnimationFrame(tick);
  },

  // 淡入动画
  fadeIn: (element: HTMLElement, duration: number = 300) => {
    element.style.opacity = '0';
    element.style.transition = `opacity ${duration}ms cubic-bezier(0.4, 0, 0.2, 1)`;
    requestAnimationFrame(() => {
      element.style.opacity = '1';
    });
  },

  // 淡出动画
  fadeOut: (element: HTMLElement, duration: number = 300) => {
    element.style.transition = `opacity ${duration}ms cubic-bezier(0.4, 0, 0.2, 1)`;
    element.style.opacity = '0';
  },

  // 缩放动画
  scaleIn: (element: HTMLElement, duration: number = 200) => {
    element.style.transform = 'scale(0.8)';
    element.style.opacity = '0';
    element.style.transition = `all ${duration}ms cubic-bezier(0.4, 0, 0.2, 1)`;
    requestAnimationFrame(() => {
      element.style.transform = 'scale(1)';
      element.style.opacity = '1';
    });
  },

  // 滑动动画
  slideIn: (element: HTMLElement, direction: 'up' | 'down' | 'left' | 'right', duration: number = 300) => {
    const transforms = {
      up: 'translateY(20px)',
      down: 'translateY(-20px)',
      left: 'translateX(20px)',
      right: 'translateX(-20px)',
    };
    
    element.style.transform = transforms[direction];
    element.style.opacity = '0';
    element.style.transition = `all ${duration}ms cubic-bezier(0.4, 0, 0.2, 1)`;
    requestAnimationFrame(() => {
      element.style.transform = 'translate(0, 0)';
      element.style.opacity = '1';
    });
  },

  // 弹跳动画
  bounceIn: (element: HTMLElement, duration: number = 400) => {
    element.style.transform = 'scale(0.3)';
    element.style.opacity = '0';
    element.style.transition = `all ${duration}ms cubic-bezier(0.68, -0.55, 0.265, 1.55)`;
    requestAnimationFrame(() => {
      element.style.transform = 'scale(1)';
      element.style.opacity = '1';
    });
  },

  // 旋转动画
  rotateIn: (element: HTMLElement, duration: number = 300) => {
    element.style.transform = 'rotate(-180deg) scale(0.8)';
    element.style.opacity = '0';
    element.style.transition = `all ${duration}ms cubic-bezier(0.4, 0, 0.2, 1)`;
    requestAnimationFrame(() => {
      element.style.transform = 'rotate(0deg) scale(1)';
      element.style.opacity = '1';
    });
  },

  // 脉冲动画
  pulse: (element: HTMLElement, duration: number = 600) => {
    const keyframes = [
      { transform: 'scale(1)', opacity: 1 },
      { transform: 'scale(1.05)', opacity: 0.8 },
      { transform: 'scale(1)', opacity: 1 },
    ];
    
    element.animate(keyframes, {
      duration,
      easing: 'ease-in-out',
    });
  },

  // 闪烁动画
  flash: (element: HTMLElement, duration: number = 300) => {
    const keyframes = [
      { opacity: 1 },
      { opacity: 0.3 },
      { opacity: 1 },
    ];
    
    element.animate(keyframes, {
      duration,
      easing: 'ease-in-out',
    });
  },

  // 摇晃动画
  shake: (element: HTMLElement, duration: number = 500) => {
    const keyframes = [
      { transform: 'translateX(0)' },
      { transform: 'translateX(-5px)' },
      { transform: 'translateX(5px)' },
      { transform: 'translateX(-5px)' },
      { transform: 'translateX(5px)' },
      { transform: 'translateX(0)' },
    ];
    
    element.animate(keyframes, {
      duration,
      easing: 'ease-in-out',
    });
  },

  // 工具提示动画
  tooltip: {
    show: (element: HTMLElement) => {
      element.style.opacity = '0';
      element.style.transform = 'translateY(10px) scale(0.95)';
      element.style.transition = 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)';
      requestAnimationFrame(() => {
        element.style.opacity = '1';
        element.style.transform = 'translateY(0) scale(1)';
      });
    },
    
    hide: (element: HTMLElement) => {
      element.style.transition = 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)';
      element.style.opacity = '0';
      element.style.transform = 'translateY(10px) scale(0.95)';
    },
  },

  // 选择框动画
  selection: {
    pulse: (element: HTMLElement) => {
      const keyframes = [
        { borderColor: 'rgba(59, 130, 246, 0.3)' },
        { borderColor: 'rgba(59, 130, 246, 0.8)' },
        { borderColor: 'rgba(59, 130, 246, 0.3)' },
      ];
      
      element.animate(keyframes, {
        duration: 600,
        easing: 'ease-in-out',
        iterations: 1,
      });
    },
  },

  // 加载动画
  loading: {
    dots: (element: HTMLElement) => {
      const keyframes = [
        { opacity: 0.3 },
        { opacity: 1 },
        { opacity: 0.3 },
      ];
      
      element.animate(keyframes, {
        duration: 1400,
        easing: 'ease-in-out',
        iterations: Infinity,
      });
    },
    
    spinner: (element: HTMLElement) => {
      const keyframes = [
        { transform: 'rotate(0deg)' },
        { transform: 'rotate(360deg)' },
      ];
      
      element.animate(keyframes, {
        duration: 1000,
        easing: 'linear',
        iterations: Infinity,
      });
    },
  },
};

// 导出默认配置
export const defaultAnimationConfig = {
  duration: 300,
  easing: 'easeOutCubic' as keyof typeof animationUtils.easing,
  delay: 0,
};

// 动画类名映射
export const animationClasses = {
  fadeIn: 'animate-fade-in',
  slideUp: 'animate-slide-up',
  slideDown: 'animate-slide-down',
  slideLeft: 'animate-slide-left',
  slideRight: 'animate-slide-right',
  scaleIn: 'animate-scale-in',
  scaleOut: 'animate-scale-out',
  bounceIn: 'animate-bounce-in',
  rotateIn: 'animate-rotate-in',
  pulse: 'animate-pulse-glow',
  hoverLift: 'hover-lift',
  hoverScale: 'hover-scale',
  hoverGlow: 'hover-glow',
};

export default animationUtils;
