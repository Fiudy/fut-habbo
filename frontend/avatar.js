export function direction(dx, dy) {
  return [['N','NE','E'],['NW','S','SE'],['W','SW','S']][1-dx][1+dy];
}

// Each pose stores ordered layers per direction. Frames retain their native foot pivots.
export function paintAvatar(ctx, atlas, pose, facing, elapsed, x, y, appearance) {
  const frames = atlas.poses[pose][facing];
  const cycle = frames.reduce((sum,frame) => sum + frame.ms, 0);
  let time = Math.max(0, elapsed) % cycle;
  const frame = frames.find(frame => {
    if (time < frame.ms) return true;
    time -= frame.ms;
    return false;
  });
  ctx.imageSmoothingEnabled = false;
  for (const layer of frame.layers) {
    const piece = atlas.parts[appearance[layer] ?? layer];
    const [sx,sy,w,h,px,py] = piece[frame.key];
    ctx.drawImage(atlas.image,sx,sy,w,h,Math.round(x)-px,Math.round(y)-py,w,h);
  }
}

export async function loadAvatar(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Falha ao carregar atlas');
  const data = await response.json();
  const image = new Image();
  image.src = new URL(data.image,response.url).href;
  await image.decode();
  return {...data,image};
}

export async function loadFootballAtlas(url) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

export function paintFootballAvatar(ctx, image, facing, elapsed, x, y, moving) {
  const directionIndex = {N: 0, NE: 1, E: 2, SE: 3, S: 4, SW: 5, W: 6, NW: 7}[facing] ?? 0;
  const frame = moving ? Math.floor(elapsed / 110) % 8 : 0;
  const sourceX = frame * 34;
  const sourceY = 0;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(image, sourceX, sourceY, 34, 80, Math.round(x - 17), Math.round(y - 74), 34, 80);
}
