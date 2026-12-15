"""Prepare untracked runtime images from the supplied SWF/Nitro data (no code execution)."""
import json, struct, zipfile, zlib
from pathlib import Path
from io import BytesIO
from PIL import Image, ImageChops, ImageOps
from xml.etree import ElementTree as XML

root=Path(__file__).resolve().parents[1]
out=root/'frontend/assets/generated'
out.mkdir(parents=True,exist_ok=True)
def u16(b,p=0):return struct.unpack_from('<H',b,p)[0]
def u32(b,p=0):return struct.unpack_from('<I',b,p)[0]
def write(name,value):(out/name).write_text(json.dumps(value,separators=(',',':')),encoding='utf-8')

def furniture(name):
    with zipfile.ZipFile(root/f'assets/football/source/{name}-swf.zip') as z:
        swf=z.read(name+'.swf')
    b=zlib.decompress(swf[8:]) if swf[:3]==b'CWS' else swf[8:]
    if swf[:3] not in (b'CWS',b'FWS') or len(b)!=u32(swf,4)-8:
        raise ValueError(f'SWF inválido: {name}')
    p=(5+(b[0]>>3)*4+7)//8+4
    ids={};bits={};assets=None
    while p<len(b):
        tag=u16(b,p);p+=2;n=tag&63
        if n==63:n=u32(b,p);p+=4
        data=b[p:p+n];p+=n
        if len(data)!=n:raise ValueError('Tag SWF truncada')
        code=tag>>6
        if code==36:bits[u16(data)]=data
        if code==87 and data[6:].lstrip().startswith(b'<?xml'):
            parsed=XML.fromstring(data[6:])
            if parsed.tag=='assets':assets=parsed
        if code==76:
            j=2
            for _ in range(u16(data)):
                i=u16(data,j);end=data.index(0,j+2)
                ids[data[j+2:end].decode().removeprefix(name+'_')]=i;j=end+1
    if assets is None:raise ValueError(f'Metadados ausentes: {name}')
    cache={}
    for node in assets:
        a=node.attrib; key=a['name']
        if '_64_' not in key:continue
        source=a.get('source',key)
        if source not in ids:
            # ptch8 declares a marking layer without a corresponding bitmap.
            if name=="fball_ptch8" and source.endswith("_c_0_0"):continue
            raise ValueError(f"Símbolo ausente: {source}")
        if source not in cache:
            data=bits[ids[source]]
            _,fmt,w,h=struct.unpack_from('<HBHH',data)
            if fmt!=5 or not (0<w<=1024 and 0<h<=1024):raise ValueError(f'Bitmap incompatível: {source}')
            raw=zlib.decompress(data[7:])
            if len(raw)!=4*w*h:raise ValueError('Bitmap truncado')
            rgba=bytearray(len(raw))
            for i in range(0,len(raw),4):
                alpha,r,g,b=raw[i:i+4]
                if 0<alpha<255:r,g,b=(min(255,round(c*255/alpha)) for c in (r,g,b))
                rgba[i:i+4]=bytes((r,g,b,alpha))
            cache[source]=Image.frombytes('RGBA',(w,h),bytes(rgba))
        im=cache[source];x,y=int(a['x']),int(a['y'])
        if a.get('flipH')=='1':im=ImageOps.mirror(im);x=im.width-x
        yield key.removeprefix(name+'_64_'),im,x,y

tiles={}
for idx in (1,2,3,4,5,7,8):
    dirs={}
    for key,img,x,y in furniture(f'fball_ptch{idx}'):
        layer,di,frame=key.split('_')
        if frame=='0':dirs.setdefault(di,[]).append((layer,img,96-x,16-y))
    for di,parts in dirs.items():
        tile=Image.new('RGBA',(192,96))
        for _,im,x,y in sorted(parts,key=lambda row:row[0]):tile.alpha_composite(im,(x,y))
        f=f'pitch-{idx}-{di}.png';tile.save(out/f,optimize=True);tiles[f'{idx}-{di}']=f
write('tiles.json',tiles)

items={}
names=['fball_ball5','fball_goal_g','fball_goal_y','fball_fnc1']
if (root/'assets/football/source/fball_ball-swf.zip').is_file():
    names.append('fball_ball')
for name in names:
    items[name]={}
    for key,img,x,y in furniture(name):
        part,di,frame=key.split('_');key=f'{di}-{part}-{frame}';f=f'{name}-{key}.png'
        img.save(out/f,optimize=True);items[name][key]={'image':f,'x':x,'y':y}
write('equipment.json',items)

def nitro(name):
    raw=(root/f'assets/avatar/source/nitro/{name}.nitro').read_bytes()
    pos=2; files={}
    for _ in range(struct.unpack_from('>H',raw)[0]):
        n=struct.unpack_from('>H',raw,pos)[0];pos+=2
        key=raw[pos:pos+n].decode();pos+=n
        size=struct.unpack_from('>I',raw,pos)[0];pos+=4
        files[key]=zlib.decompress(raw[pos:pos+size]);pos+=size
    meta=json.loads(files[name+'.json'])
    tex=Image.open(BytesIO(files[name+'.png'])).convert('RGBA')
    def frame(key):
        off=meta['assets'].get(key)
        if off is None:return None
        key=off.get('source',key)
        rect=meta['spritesheet']['frames'][name+'_'+key]['frame']
        x,y,w,h=(rect[c] for c in ('x','y','w','h'))
        return tex.crop((x,y,x+w,y+h)), -off['x'], -off['y']
    return frame

body=nitro('hh_human_body');shirt=nitro('shirt_M_football3')
pants=nitro('trousers_U_football');shoes=nitro('shoes_U_football')
def tint(im,color):
    gray=im.convert('L')
    r=ImageChops.multiply(Image.merge('RGB',(gray,gray,gray)),Image.new('RGB',im.size,color))
    r.putalpha(im.getchannel('A'))
    return r

def outfit(di,pose,phase,side):
    mirrored=4<=di<=6
    src={4:2,5:1,6:0}.get(di,di)
    top,shorts,skin=(((255,125,98),(91,65,71),(243,201,159)) if side=='red'
        else ((113,196,255),(60,86,125),(221,170,124)))
    base=Image.new('RGBA',(80,96))
    def add(lib,part,ident,color,fixed=False):
        result=None if fixed else lib(f'h_{pose}_{part}_{ident}_{src}_{phase}')
        if result is None:result=lib(f'h_std_{part}_{ident}_{src}_0')
        if result:
            im,x,y=result
            base.alpha_composite(tint(im,color),(x+8,y+75))
    near,far=('rh','lh') if src in (1,2,3) else ('lh','rh')
    def arm(a):
        add(body,a,1,skin)
        sleeve='ls' if a=='lh' else 'rs'
        add(shirt,sleeve,2167,top);add(shirt,sleeve,2168,(246,231,201))
    arm(far);add(body,'bd',1,skin)
    for ident,color in ((2181,shorts),(2182,(245,234,197)),(2183,shorts)):add(pants,'lg',ident,color)
    for ident,color in ((2178,(88,85,81)),(2179,(247,240,216)),(2180,(110,119,127))):add(shoes,'sh',ident,color)
    for ident,color in ((2167,top),(2168,(251,240,213)),(2169,top)):add(shirt,'ch',ident,color)
    arm(near);add(body,'hd',1,skin,True)
    return ImageOps.mirror(base) if mirrored else base

atlas=Image.new('RGBA',(400,96*16))
feet=[]
for row,side in enumerate(('red','blue')):
    for di in range(8):
        for col in range(5):
            im=outfit(di,'std' if col==0 else 'wlk',max(col-1,0),side)
            # The last opaque shoe pixel varies by frame. Store its y anchor.
            feet.append(im.getchannel('A').point(lambda alpha:255 if alpha>=96 else 0).getbbox()[3]-1)
            atlas.alpha_composite(im,(col*80,(row*8+di)*96))
atlas.save(out/'players.png',optimize=True)
write('players.json',{'image':'players.png','width':80,'height':96,'origin':[40,83],'sideRow':{'red':0,'blue':1},'feet':feet})
print(f'{len(tiles)} peças de piso, {sum(map(len,items.values()))} camadas, 80 poses')
