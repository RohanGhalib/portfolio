/**
 * Client-side helper to resize an image and convert it to WebP format using HTML5 Canvas.
 * Maintaining aspect ratio.
 * 
 * @param {File} file - The original uploaded file object.
 * @param {number} maxWidth - Maximum allowed width (defaults to 1600px).
 * @returns {Promise<File>} - A promise that resolves to the optimized WebP File object.
 */
export function resizeAndConvertToWebP(file, maxWidth = 1600) {
  return new Promise((resolve, reject) => {
    // If it's not an image, resolve with original
    if (!file.type.startsWith('image/')) {
      resolve(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((maxWidth / width) * height);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        // Enable high-quality image scaling
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob((blob) => {
          if (!blob) {
            reject(new Error('Canvas WebP compression returned empty blob.'));
            return;
          }
          
          const originalName = file.name;
          const dotIdx = originalName.lastIndexOf('.');
          const baseName = dotIdx !== -1 ? originalName.substring(0, dotIdx) : originalName;
          
          const webpFile = new File([blob], `${baseName}.webp`, {
            type: 'image/webp',
            lastModified: Date.now()
          });
          
          resolve(webpFile);
        }, 'image/webp', 0.85); // 85% WebP quality
      };
      img.onerror = () => {
        reject(new Error('Invalid image file content.'));
      };
      img.src = event.target.result;
    };
    reader.onerror = () => {
      reject(new Error('Failed to read image file.'));
    };
    reader.readAsDataURL(file);
  });
}
