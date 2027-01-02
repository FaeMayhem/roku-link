"""gathers every ready-made figure as scalable art with its true edges -> cast.json {name: [x, y, w, h, svg-inside]}"""
import sys,re,json,glob,os,io
from PIL import Image
from playwright.sync_api import sync_playwright
RL=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SITE=sys.argv[1]
sys.argv=['x',SITE]; sys.path.insert(0,RL)
import make_cat as C
A={}
def add(n,s):
    s=re.sub(r'<\?xml.*?\?>|<!--.*?-->|<!DOCTYPE.*?>','',s,flags=re.S); m=re.search(r'<svg([^>]*)>(.*)</svg>',s,re.S); vb=re.search(r'viewBox="([^"]+)"',m[1])
    if vb: v=[float(t) for t in re.split(r'[ ,]+',vb[1].strip())]
    else: v=[0,0,float(re.search(r'width="([\d.]+)',m[1])[1]),float(re.search(r'height="([\d.]+)',m[1])[1])]
    b=m[2]; pre=re.sub(r'\W','',n)+'_'
    for i in set(re.findall(r'\bid="([^"]+)"',b)): b=b.replace(f'id="{i}"',f'id="{pre}{i}"').replace(f'url(#{i})',f'url(#{pre}{i})').replace(f'href="#{i}"',f'href="#{pre}{i}"')
    A[n]=v+[b]
for f in glob.glob(SITE+'/assets/stickers/*.svg')+glob.glob(SITE+'/assets/ghosts/*/*.svg')+glob.glob(SITE+'/assets/icons/*.svg'):
    add(os.path.basename(f)[:-4].replace('ghost-',''),open(f).read())
for c in (C.TOMMY,C.VES,C.YIN):
    C.P=c; n={'cat':'tommy','ves':'ves','yin':'yin'}[c['name']]
    for fn,k in ((C.sitting,0),(C.walk,0),(C.walk,2),(C.gallop,2),(C.belly,1),(C.loaf,0),(C.side,0),(C.big,0)):
        C.LEFT=False; add(f'{n}-{fn.__name__}{k}',C.svg(fn(k),312,200,False))
    C.LEFT=False; add(f'{n}-up',C.svg(C.lying(0,True),312,200,False)); add(f'{n}-sleep',C.svg(C.lying(0),312,200,False))
C.P=C.TOMMY; add('tommy-grab',f'<svg width="200" height="312">{C.grab(0)}</svg>')
C.P=C.YIN; add('yin-cower',C.svg(C.cower(0),312,200,False)); add('yin-slink',C.svg(C.slink(0),312,200,False))
src=open(RL+'/make_game.py').read(); ns={'__file__':RL+'/make_game.py'}; exec(src[:src.index('with sync_playwright')].replace('os.makedirs(SND, exist_ok=True)',''),ns)
for m in ('ok','mad','nap'): add('gerald-'+m,ns['gerald'](0,m))
src=open(RL+'/make_games.py').read(); ns={'__file__':RL+'/make_games.py'}; exec(src[:src.index("if __name__ == '__main__'")],ns)
for k in ('bat','rat','books','stool','cauldron','web')+tuple(f'bottle{i}' for i in range(6)): w,h,s=ns['S'][k][:3]; add(k,f'<svg width="{w}" height="{h}">{s}</svg>')
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':1000,'height':1000})
    for n,(x,y,w,h,s) in A.items():
        m=.25; W=w*(1+2*m); H=h*(1+2*m); k=1000/max(W,H)
        g.set_content(f'<body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1000" height="1000" viewBox="{x-w*m} {y-h*m} {1000/k} {1000/k}">{s}</svg>')
        bb=Image.open(io.BytesIO(g.screenshot(omit_background=True))).getchannel('A').point(lambda v:255 if v>40 else 0).getbbox()
        A[n]=[x-w*m+bb[0]/k,y-h*m+bb[1]/k,(bb[2]-bb[0])/k,(bb[3]-bb[1])/k,s]
json.dump(A,open('cast.json','w')); print(len(A),' '.join(sorted(A)))
