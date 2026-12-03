/**
 * Compresses and resizes user-uploaded images on the client via <canvas>
 * so uploads to Supabase Storage and profile avatars stay lightweight (~50–120 KB).
 */
export async function compressImageFile(
  file: File,
  maxWidth = 960,
  quality = 0.8
): Promise<{ blob: Blob; dataUrl: string }> {
  const imageUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = imageUrl;
    });

    const scale = img.width > maxWidth ? maxWidth / img.width : 1;
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context unavailable');
    }
    ctx.drawImage(img, 0, 0, width, height);

    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Image compression failed'))),
        'image/jpeg',
        quality
      );
    });

    return { blob, dataUrl };
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

