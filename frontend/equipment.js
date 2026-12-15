export async function loadEquipment(url) {
  const response=await fetch(url);
  if(!response.ok) throw new Error('Falha ao carregar bola e traves');
  const items=await response.json();
  const textures=new Map();
  for(const item of Object.values(items)){
    for(const part of Object.values(item)){
      if(!part.image) continue;
      if(!textures.has(part.image)){
        const image=new Image();
        image.src=new URL(part.image,response.url).href;
        await image.decode();
        textures.set(part.image,image);
      }
      part.image=textures.get(part.image);
    }
  }
  return items;
}

function paint(ctx,part,x,y){
  if(!part?.image)return;
  ctx.save();
  ctx.translate(Math.round(x),Math.round(y));
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(part.image,-part.x,-part.y);
  ctx.restore();
}

export function paintFootball(ctx,item,ball,at,x,y){
  const move=ball.move;
  const dirs=[[0,1,2],[7,4,3],[6,5,4]];
  const facing=move?dirs[1-Math.sign(move.x-ball.x)][1+Math.sign(move.y-ball.y)]:0;
  const progress=move?Math.max(0,(at-move.start)/move.duration):0;
  const frame=1+Math.min(2,Math.floor(progress*3));
  paint(ctx,item[facing+'-sd-0'],x,y);
  paint(ctx,item[facing+'-a-'+frame],x,y);
}

export function goalLayers(ctx,item,edge,goal,side,project){
  const facing=side<0?0:4;
  // Native furniture spans 3 cells. Keep the existing server opening and
  // center the visual net on it without stretching the authored pixels.
  const middle=(goal[0]+goal[1])/2;
  const [startX,startY]=project(edge,middle-1.5);
  const x=startX+(side>0?32:0);
  const y=startY+(side<0?16:0);
  const layers=[];
  for(const key of ['sd','a','b','c','d']){
    const part=item[facing+'-'+key+'-0'];
    if(!part?.image) continue;
    const depth=key==='sd'?-Infinity:y+(part.image.height-part.y);
    layers.push({y:depth,draw:()=>paint(ctx,part,x,y)});
  }
  return layers;
}

export function paintSideline(ctx,item,x,y){ paint(ctx,item?.['6-a-0'],x,y); }
