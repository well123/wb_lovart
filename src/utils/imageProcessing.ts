// 图像处理工具类
export class ImageProcessor {
  
  // 调整图片大小
  static resizeImage(
    canvas: HTMLCanvasElement, 
    width: number, 
    height: number,
    maintainAspectRatio: boolean = true
  ): HTMLCanvasElement {
    const resizedCanvas = document.createElement('canvas');
    const ctx = resizedCanvas.getContext('2d')!;
    
    if (maintainAspectRatio) {
      const aspectRatio = canvas.width / canvas.height;
      if (width / height > aspectRatio) {
        width = height * aspectRatio;
      } else {
        height = width / aspectRatio;
      }
    }
    
    resizedCanvas.width = width;
    resizedCanvas.height = height;
    
    ctx.drawImage(canvas, 0, 0, width, height);
    return resizedCanvas;
  }
  
  // 裁剪图片
  static cropImage(
    canvas: HTMLCanvasElement,
    x: number,
    y: number,
    width: number,
    height: number
  ): HTMLCanvasElement {
    const croppedCanvas = document.createElement('canvas');
    const ctx = croppedCanvas.getContext('2d')!;
    
    croppedCanvas.width = width;
    croppedCanvas.height = height;
    
    ctx.drawImage(canvas, x, y, width, height, 0, 0, width, height);
    return croppedCanvas;
  }
  
  // 旋转图片
  static rotateImage(canvas: HTMLCanvasElement, angle: number): HTMLCanvasElement {
    const rotatedCanvas = document.createElement('canvas');
    const ctx = rotatedCanvas.getContext('2d')!;
    
    const radian = (angle * Math.PI) / 180;
    const cos = Math.abs(Math.cos(radian));
    const sin = Math.abs(Math.sin(radian));
    
    rotatedCanvas.width = canvas.width * cos + canvas.height * sin;
    rotatedCanvas.height = canvas.width * sin + canvas.height * cos;
    
    ctx.translate(rotatedCanvas.width / 2, rotatedCanvas.height / 2);
    ctx.rotate(radian);
    ctx.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);
    
    return rotatedCanvas;
  }
  
  // 翻转图片
  static flipImage(canvas: HTMLCanvasElement, horizontal: boolean = true): HTMLCanvasElement {
    const flippedCanvas = document.createElement('canvas');
    const ctx = flippedCanvas.getContext('2d')!;
    
    flippedCanvas.width = canvas.width;
    flippedCanvas.height = canvas.height;
    
    if (horizontal) {
      ctx.scale(-1, 1);
      ctx.drawImage(canvas, -canvas.width, 0);
    } else {
      ctx.scale(1, -1);
      ctx.drawImage(canvas, 0, -canvas.height);
    }
    
    return flippedCanvas;
  }
  
  // 调整亮度
  static adjustBrightness(canvas: HTMLCanvasElement, brightness: number): HTMLCanvasElement {
    const adjustedCanvas = document.createElement('canvas');
    const ctx = adjustedCanvas.getContext('2d')!;
    
    adjustedCanvas.width = canvas.width;
    adjustedCanvas.height = canvas.height;
    
    ctx.drawImage(canvas, 0, 0);
    
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    
    for (let i = 0; i < data.length; i += 4) {
      data[i] = Math.min(255, Math.max(0, data[i] + brightness));     // Red
      data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + brightness)); // Green
      data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + brightness)); // Blue
    }
    
    ctx.putImageData(imageData, 0, 0);
    return adjustedCanvas;
  }
  
  // 调整对比度
  static adjustContrast(canvas: HTMLCanvasElement, contrast: number): HTMLCanvasElement {
    const adjustedCanvas = document.createElement('canvas');
    const ctx = adjustedCanvas.getContext('2d')!;
    
    adjustedCanvas.width = canvas.width;
    adjustedCanvas.height = canvas.height;
    
    ctx.drawImage(canvas, 0, 0);
    
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));
    
    for (let i = 0; i < data.length; i += 4) {
      data[i] = Math.min(255, Math.max(0, factor * (data[i] - 128) + 128));
      data[i + 1] = Math.min(255, Math.max(0, factor * (data[i + 1] - 128) + 128));
      data[i + 2] = Math.min(255, Math.max(0, factor * (data[i + 2] - 128) + 128));
    }
    
    ctx.putImageData(imageData, 0, 0);
    return adjustedCanvas;
  }
  
  // 转换为灰度
  static toGrayscale(canvas: HTMLCanvasElement): HTMLCanvasElement {
    const grayscaleCanvas = document.createElement('canvas');
    const ctx = grayscaleCanvas.getContext('2d')!;
    
    grayscaleCanvas.width = canvas.width;
    grayscaleCanvas.height = canvas.height;
    
    ctx.drawImage(canvas, 0, 0);
    
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    
    for (let i = 0; i < data.length; i += 4) {
      const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
      data[i] = gray;     // Red
      data[i + 1] = gray; // Green
      data[i + 2] = gray; // Blue
    }
    
    ctx.putImageData(imageData, 0, 0);
    return grayscaleCanvas;
  }
  
  // 模糊效果
  static blur(canvas: HTMLCanvasElement, radius: number = 5): HTMLCanvasElement {
    const blurredCanvas = document.createElement('canvas');
    const ctx = blurredCanvas.getContext('2d')!;
    
    blurredCanvas.width = canvas.width;
    blurredCanvas.height = canvas.height;
    
    ctx.filter = `blur(${radius}px)`;
    ctx.drawImage(canvas, 0, 0);
    
    return blurredCanvas;
  }
  
  // 将Canvas转换为DataURL
  static canvasToDataURL(canvas: HTMLCanvasElement, quality: number = 0.9): string {
    return canvas.toDataURL('image/png', quality);
  }
  
  // 从File创建Canvas
  static async fileToCanvas(file: File): Promise<HTMLCanvasElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        resolve(canvas);
      };
      
      img.onerror = reject;
      
      const reader = new FileReader();
      reader.onload = (e) => {
        img.src = e.target?.result as string;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
  
  // 从URL创建Canvas
  static async urlToCanvas(url: string): Promise<HTMLCanvasElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        resolve(canvas);
      };
      
      img.onerror = reject;
      img.src = url;
    });
  }
}



