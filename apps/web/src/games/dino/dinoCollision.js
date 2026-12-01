const hitMasks = new Map();

export function preloadHitMasks(sprites) {
  for (const sprite of sprites) {
    const url = new URL(sprite, document.baseURI).href;
    if (hitMasks.has(url)) continue;

    hitMasks.set(url, null);
    const image = new Image();
    image.addEventListener('load', () => {
      const { naturalWidth: width, naturalHeight: height } = image;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      if (!context) return;

      context.drawImage(image, 0, 0);
      const { data } = context.getImageData(0, 0, width, height);
      hitMasks.set(url, { width, height, data });
    }, { once: true });
    image.src = url;
  }
}

function hitMaskFor(element) {
  const background = getComputedStyle(element).backgroundImage;
  if (!background.startsWith('url(')) return undefined;
  return hitMasks.get(background.slice(4, -1).replace(/^["']|["']$/g, ''));
}

function isSolid(mask, rect, x, y) {
  const column = Math.floor((x - rect.left) * mask.width / rect.width);
  const row = Math.floor((y - rect.top) * mask.height / rect.height);
  return mask.data[(row * mask.width + column) * 4 + 3] >= 160;
}

export function spritesCollide(dino, dinoRect, obstacle) {
  const obstacleRect = obstacle.getBoundingClientRect();
  const left = Math.max(dinoRect.left, obstacleRect.left);
  const right = Math.min(dinoRect.right, obstacleRect.right);
  const top = Math.max(dinoRect.top, obstacleRect.top);
  const bottom = Math.min(dinoRect.bottom, obstacleRect.bottom);
  if (left >= right || top >= bottom) return false;

  const dinoMask = hitMaskFor(dino);
  const obstacleMask = hitMaskFor(obstacle);
  if (!dinoMask || !obstacleMask) return false;

  // Sample shared CSS pixel centers so transparent sprite margins do not count as contact.
  const firstX = Math.ceil(left - .5) + .5;
  const firstY = Math.ceil(top - .5) + .5;
  for (let y = firstY; y < bottom; y += 1) {
    for (let x = firstX; x < right; x += 1) {
      if (isSolid(dinoMask, dinoRect, x, y) && isSolid(obstacleMask, obstacleRect, x, y)) return true;
    }
  }
  return false;
}
