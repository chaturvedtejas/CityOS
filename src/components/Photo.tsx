import React, { useState } from 'react';
import { ImageOff } from 'lucide-react';

/** Shows a photo, or a quiet placeholder when there is none or it cannot be loaded. */
export const Photo: React.FC<{ src?: string; alt: string; className?: string }> = ({ src, alt, className = '' }) => {
  const [broken, setBroken] = useState<string>();
  if (src && src !== broken) return <img src={src} alt={alt} className={className} onError={() => setBroken(src)} />;
  return (
    <div className={`${className} flex items-center justify-center bg-slate-200 text-slate-500`} role="img" aria-label="No photo">
      <ImageOff className="w-5 h-5" />
    </div>
  );
};

/** Makes a chosen picture small enough to send (at most 1280 pixels wide or high). */
export async function readPhoto(file: File): Promise<string> {
  const image = await createImageBitmap(file).catch(() => {
    throw new Error('This file is not a picture that the browser can open.');
  });
  const scale = Math.min(1, 1280 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.8);
}
