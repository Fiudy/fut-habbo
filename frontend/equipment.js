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
        image.src=part.image;
        await image.decode();
        textures.set(part.image,image);
      }
      part.image=textures.get(part.image);
    }
  }
  return items;
}

function paint(ctx,part,x,y,scale){
  ctx.save();
  ctx.translate(Math.round(x),Math.round(y));
  ctx.scale(part.flip?-scale:scale,scale);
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
  paint(ctx,item[facing+'-sd-0'],x,y,28/64);
  paint(ctx,item[facing+'-a-'+frame],x,y,28/64);
}

export function goalLayers(ctx,item,edge,goal,side,project){
  const facing=side<0?0:4;
  const [startX,startY]=project(edge,goal[0]-.5);
  const [endX]=project(edge,goal[1]+.5);
  // The supplied 64px furniture has a 3-cell mouth, 96px along screen X.
  const scale=(endX-startX)/96;
  const x=startX+(side>0?32:0)*scale;
  const y=startY+(side<0?16:0)*scale;
  const layers=[];
  for(const key of ['sd','a','b','c','d']){
    const part=item[facing+'-'+key+'-0'];
    if(!part?.image) continue;
    const depth=key==='sd'?-Infinity:y+(part.image.height-part.y)*scale;
    layers.push({y:depth,draw:()=>paint(ctx,part,x,y,scale)});
  }
  return layers;
}
