export function currentPos(entity,at){
  const m=entity.move;
  const t=m?Math.min(1,Math.max(0,(at-m.start)/m.duration)):0;
  return [entity.x+(m?m.x-entity.x:0)*t,entity.y+(m?m.y-entity.y:0)*t];
}
