import fs from 'node:fs';
import {createRequire} from 'node:module';
import {Game} from '../backend/game.js';

const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const browser=await chromium.launch({channel:'msedge',args:['--no-proxy-server']});
const output='docs/evidencias';
fs.mkdirSync(output,{recursive:true});
try {
  const page=await browser.newPage();
  const game=new Game();
  game.join('a');
  game.join('b');
  let socket;
  await page.routeWebSocket('**/ws',connection=>{
    socket=connection;
    socket.send(JSON.stringify({type:'welcome',id:'a',side:'red'}));
    socket.send(JSON.stringify(game.snapshot(0)));
  });
  await page.goto(process.env.FUT_URL || 'http://localhost:8081');
  await page.waitForFunction(()=>document.querySelector('#notice').hidden);
  const canvas=page.locator('#field');
  for(const [width,zoom] of [[1024,1],[768,1.25]]){
    await page.setViewportSize({width,height:768});
    await page.evaluate(z=>{document.body.style.zoom=z},zoom);
    await page.mouse.move(0,0);
    const bounds=await canvas.boundingBox();
    const still=await canvas.screenshot();
    await page.mouse.move(bounds.x+bounds.width*.55,bounds.y+bounds.height*.55);
    await page.waitForTimeout(100);
    const hover=await canvas.screenshot();
    const pair=await page.evaluate(async images=>{
      const strips=await Promise.all(images.map(async data=>{
        const image=new Image();
        image.src='data:image/png;base64,'+data;
        await image.decode();
        return image;
      }));
      const sheet=document.createElement('canvas');
      sheet.width=strips[0].width*2;
      sheet.height=strips[0].height;
      strips.forEach((image,i)=>sheet.getContext('2d').drawImage(image,i*image.width,0));
      return sheet.toDataURL().split(',')[1];
    },[still,hover].map(buf=>buf.toString('base64')));
    fs.writeFileSync(output+'/quadra-'+width+'.png',Buffer.from(pair,'base64'));
  }
  await page.mouse.move(0,0);
  await canvas.evaluate(field=>{
    window.recording=new MediaRecorder(field.captureStream(25),{mimeType:'video/webm;codecs=vp8'});
    window.chunks=[];
    recording.ondataavailable=e=>chunks.push(e.data);
    recording.start();
  });
  for(let t=0;t<=6500;t+=50){
    if(t===250)game.target('a',10,8,t);
    if(t===550)game.target('a',10,5,t);
    if(t===2000){
      game.reset();
      Object.assign(game.players.get('a'),{x:8,y:8});
      Object.assign(game.ball,{x:8,y:8});
      game.target('a',7,7,t);
    }
    if(t===4000){
      game.reset();
      Object.assign(game.ball,{x:7,y:1});
      Object.assign(game.players.get('a'),{x:7,y:2});
      game.target('a',7,1,t);
    }
    game.tick(t);
    socket.send(JSON.stringify(game.snapshot(t)));
    await page.waitForTimeout(50);
  }
  const bytes=await page.evaluate(async()=>{
    await new Promise(resolve=>{recording.onstop=resolve;recording.stop()});
    return Array.from(new Uint8Array(await new Blob(chunks).arrayBuffer()));
  });
  fs.writeFileSync(output+'/lances.webm',Buffer.from(bytes));
} finally {
  await browser.close();
}
