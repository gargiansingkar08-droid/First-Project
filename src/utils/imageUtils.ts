export async function compressImageFile(
  file: File,
  maxDimension = 1024,
  quality = 0.85
): Promise<{ base64: string; mimeType: string; dataUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const originalDataUrl = String(reader.result ?? '');
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const targetWidth = Math.max(1, Math.round(img.width * scale));
        const targetHeight = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          const base64 = originalDataUrl.split(',')[1] ?? '';
          resolve({
            base64,
            mimeType: file.type || 'image/jpeg',
            dataUrl: originalDataUrl,
          });
          return;
        }

        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        const outputMime = 'image/jpeg';
        const compressedDataUrl = canvas.toDataURL(outputMime, quality);
        const base64 = compressedDataUrl.split(',')[1] ?? '';
        resolve({
          base64,
          mimeType: outputMime,
          dataUrl: compressedDataUrl,
        });
      };
      img.src = originalDataUrl;
    };
    reader.readAsDataURL(file);
  });
}
