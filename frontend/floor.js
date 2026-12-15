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
