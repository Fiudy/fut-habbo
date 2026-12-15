const widths = [3,3,2,2,3,2,2,3,3];
const heights = [3,3,1,3,1,3,3];

// Directions are the furniture library's identifiers. East on the long
// field axis projects up and right; the other axis projects down and right.
function piece(i,j) {
  const lastX=widths.length-1,lastY=heights.length-1;
  if(i===0 || i===lastX){
    if(j===0) return i===0?'1-0':'1-2';
    if(j===lastY) return i===0?'1-6':'1-4';
    if(j===3) return i===0?'7-0':'7-4';
    return i===0?'2-0':'2-6';
  }
  if(i===4){
    if(j===0) return '3-0';
    if(j===lastY) return '3-6';
    return j===3?'5-0':'4-0';
  }
  if(j===0) return '2-2';
  if(j===lastY) return '2-4';
  return '8-0';
}

export async function loadPitch(url, project, canvas) {
  const response=await fetch(url);
  if(!response.ok) throw new Error('Falha ao carregar peças da quadra');
  const sources=await response.json();
  const cache=new Map();
  for(let i=0;i<widths.length;i++)for(let j=0;j<heights.length;j++){
    const key=piece(i,j);
    if(cache.has(key)) continue;
    const image=new Image();
    if(!sources[key]) throw new Error('Peça de piso ausente: '+key);
    image.src=new URL(sources[key],response.url).href;
    await image.decode();
    cache.set(key,image);
  }
  const floor=document.createElement('canvas');
  floor.width=canvas.width;
  floor.height=canvas.height;
  const ctx=floor.getContext('2d');
  // The 192×96 patch is drawn once at native size, not prefiltered.
  ctx.imageSmoothingEnabled=false;
  let x=-.5;
  for(const [i,width] of widths.entries()){
    let y=-.5;
    for(const [j,height] of heights.entries()){
      const corners=[[x,y],[x+width,y],[x+width,y+height],[x,y+height]];
      const [cx,cy]=project(x+width/2,y+height/2);
      const [right,down]=project(x+width/2,y+height/2+1);
      const hw=right-cx,hh=down-cy;
      ctx.save();
      ctx.beginPath();
      corners.forEach(([a,b],k)=>{
        const [px,py]=project(a,b);
        if(k===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
      });
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(cache.get(piece(i,j)),cx-3*hw,cy-3*hh);
      ctx.restore();
      y+=height;
    }
    x+=width;
  }
  return floor;
}
