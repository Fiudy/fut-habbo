export function createFloor(originX, originY, halfWidth) {
  const halfHeight = halfWidth / 2;
  function project(x, y) {
    return [originX + (x + y) * halfWidth, originY + (y - x) * halfHeight];
  }
  function cell(px, py) {
    const sum = (px - originX) / halfWidth;
    const difference = (py - originY) / halfHeight;
    return { x: Math.floor((sum - difference + 1) / 2), y: Math.floor((sum + difference + 1) / 2) };
  }
  function tile(x, y) {
    return [[.5,-.5],[.5,.5],[-.5,.5],[-.5,-.5]].map(([dx,dy]) => project(x+dx,y+dy));
  }
  return {project, cell, tile};
}

// Match the canvas to a discrete device-pixel scale, rather than stretching
// to the stage at an arbitrary CSS ratio. The hit-test still uses its rect.
export function cameraSize(width,height,availableWidth,availableHeight,dpr=1,mode='full'){
  const fit=Math.min(availableWidth*dpr/width,availableHeight*dpr/height);
  const overview=[1,.5,.25].find(scale=>scale<=fit)??.25;
  const scale=mode==='close'?Math.max(1,overview*2):overview;
  return {width:width*scale/dpr,height:height*scale/dpr,scale};
}
