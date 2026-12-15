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
  const response=await fetch(url);
  if(!response.ok) throw new Error('Falha ao carregar os uniformes');
  const data=await response.json();
  const image=new Image();
  image.src=new URL(data.image,response.url).href;
  await image.decode();
  if(image.width!==data.width*5 || image.height!==data.height*16 || data.feet?.length!==80)
    throw new Error('Dimensões inesperadas do atlas de futebol');
  return {...data,image};
}

export function footballFrame(atlas,side,facing,elapsed,moving,stepMs=500) {
  const directionIndex={N:7,NE:0,E:1,SE:2,S:3,SW:4,W:5,NW:6}[facing]??3;
  const frame=moving ? 1+Math.floor(Math.max(0,elapsed)/(stepMs/4))%4 : 0;
  return {x:frame*atlas.width,y:(atlas.sideRow[side]*8+directionIndex)*atlas.height};
}

export function paintFootballAvatar(ctx,atlas,side,facing,elapsed,x,y,moving,stepMs) {
  const source=footballFrame(atlas,side,facing,elapsed,moving,stepMs);
  const {width,height,origin}=atlas;
  ctx.imageSmoothingEnabled=false;
  const foot=atlas.feet?.[(source.y/height)*5+source.x/width]??origin[1];
  ctx.drawImage(atlas.image,source.x,source.y,width,height,Math.round(x)-origin[0],Math.round(y)-foot,width,height);
}
