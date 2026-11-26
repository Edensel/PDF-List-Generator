export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function resolveImageDimensions(dataUrl) {
  return new Promise((resolve) => {
    const image = new Image();
    const timeout = window.setTimeout(() => resolve(null), 1000);
    image.onload = () => {
      window.clearTimeout(timeout);
      resolve({
        width: image.naturalWidth || image.width,
        height: image.naturalHeight || image.height,
      });
    };
    image.onerror = () => {
      window.clearTimeout(timeout);
      resolve(null);
    };
    image.src = dataUrl;
  });
}

export async function loadLogoAsset(dataUrl) {
  const dimensions = await resolveImageDimensions(dataUrl);
  return {
    dataUrl,
    aspectRatio: dimensions ? dimensions.width / dimensions.height : undefined,
  };
}

export async function fetchDefaultLogo() {
  const response = await fetch('/brand/moringa-logo.png');
  if (!response.ok) throw new Error('Default logo could not be loaded');
  const blob = await response.blob();
  const dataUrl = await readFileAsDataUrl(
    new File([blob], 'moringa-logo.png', { type: blob.type || 'image/png' }),
  );
  return loadLogoAsset(dataUrl);
}
