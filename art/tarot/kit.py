"""everything the deck needs that the house didn't already have as line art. Each thing is drawn about 0,0"""
import json,math,random,os
H=os.path.dirname(os.path.abspath(__file__)); CAST=json.load(open(H+'/cast.json'))
INK='#1b1310'; K=f'stroke="{INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"'
def at(s,x,y,k=1,r=0,fx=1): return f'<g transform="translate({x:.1f} {y:.1f}) rotate({r}) scale({k*fx:.3f} {k:.3f})">{s}</g>'
def who(n,x,y,h,r=0,flip=False,o=1):
    "a figure from the house, standing with its feet at x,y and h tall"
    bx,by,w,hh,s=CAST[n]; k=h/hh
    return f'<g opacity="{o}" transform="translate({x:.1f} {y:.1f}) rotate({r}) scale({-k if flip else k:.4f} {k:.4f}) translate({-(bx+w/2):.2f} {-(by+hh):.2f})">{s}</g>'
def P(d,f,w=2.6,x=''): return f'<path d="{d}" fill="{f}" stroke="{INK}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round" {x}/>'
def L(d,c,w=3,o=1): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round" opacity="{o}"/>'
def LL(d,c,w=4): return L(d,INK,w+4.5)+L(d,c,w)
def C(x,y,r,f,w=2.6): return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{f}" stroke="{INK}" stroke-width="{w}"/>' if w else f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{f}"/>'
def EL(x,y,a,b,f,w=2.6): return f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{a}" ry="{b}" fill="{f}" stroke="{INK}" stroke-width="{w}"/>' if w else f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{a}" ry="{b}" fill="{f}"/>'
def RC(x,y,w,h,f,r=0,s=2.6): return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{r}" fill="{f}"'+(f' stroke="{INK}" stroke-width="{s}" stroke-linejoin="round"/>' if s else '/>')
# ---- the organs, each about 60 across
O={}
O['heart']=P('M-9 -20 C-12 -34 -6 -38 -2 -36 L-2 -18Z','#8fa9d9')+P('M0 -16 C-2 -34 6 -42 14 -36 C22 -32 20 -22 14 -14Z','#e28a7c')+P('M12 -37 l2 -7 M18 -33 l6 -4','none',5)+L('M12 -37 l2 -7 M18 -33 l6 -4','#e28a7c',2.2)+P('M-4 -18 C-22 -26 -32 -8 -24 8 C-16 24 2 34 10 33 C22 30 28 10 24 -6 C20 -20 6 -20 -4 -18Z','#c2353f')+L('M4 -12 C-2 2 2 16 8 26 M0 2 C-8 4 -12 12 -12 16 M4 12 C12 10 16 4 17 -2','#7f1d2b',2.4)+L('M-20 -8 q4 -6 9 -6','#f0a59a',3.4)
O['brain']=P('M6 16 Q10 30 16 34 L24 32 Q20 22 20 14Z','#d98fa0')+P('M14 16 C22 24 34 18 32 8 L14 6Z','#c97a90')+P('M-32 8 C-40 -4 -30 -18 -22 -18 C-16 -30 2 -32 8 -26 C20 -32 34 -20 31 -10 C40 0 32 14 20 12 C14 20 -2 20 -8 15 C-18 20 -30 18 -32 8Z','#f0aebc')+L('M-26 -2 q8 -8 14 0 q6 6 12 -2 M-20 -14 q8 2 6 8 M-6 -24 q6 4 0 10 q-2 4 4 6 M10 -22 q8 2 6 8 q-4 6 2 8 q6 2 8 -4 M-20 10 q6 -6 12 0 M4 10 q4 -8 12 -4 M22 4 q4 -2 6 -6','#b8607a',2.4)
O['lungs']=LL('M0 -36 V-14 M0 -14 L-10 -4 M0 -14 L10 -4','#e9dcc4',5)+L('M-3.5 -32 h7 M-3.5 -26 h7 M-3.5 -20 h7','#a08a6a',1.8)+P('M-6 -14 C-18 -26 -34 2 -32 26 C-26 34 -12 28 -7 20Z','#e79aa4')+P('M6 -14 C18 -26 34 2 32 26 C26 34 15 28 9 21 C6 12 14 8 7 2Z','#e79aa4')+L('M-10 0 L-22 10 M-14 3 L-16 18 M-18 7 L-27 20 M12 -4 L22 8 M16 1 L18 16 M19 5 L27 18','#b25e70',2.2)
O['stomach']=P('M-12 -34 L-2 -36 C0 -24 2 -22 10 -24 C30 -28 36 4 22 20 C8 34 -12 24 -20 24 L-32 30 L-36 20 C-24 10 -16 14 -8 10 C4 2 -8 -12 -12 -34Z','#eba98c')+L('M4 -12 q12 -4 18 6 M6 -2 q8 -2 12 6 M0 12 q10 2 16 -4','#b7674f',2.4)
O['liver']=P('M-34 4 C-36 -18 -10 -26 8 -20 C22 -18 34 -16 36 -8 C32 2 14 4 6 12 C-4 24 -32 24 -34 4Z','#9a4a32')+P('M-6 16 q-4 14 4 16 q8 -2 6 -18Z','#7fa04a')+L('M-26 -4 q4 -10 14 -11 M4 -20 q-4 14 0 28','#c97d5c',2.6)
O['kidneys']=LL('M-10 0 Q-4 2 -3 34 M10 0 Q4 2 3 34','#e6cf8a',3)+''.join(P(f'M{f*12} -24 C{f*36} -30 {f*38} 22 {f*14} 20 C{f*6} 16 {f*16} 6 {f*10} -2 C{f*6} -10 {f*4} -20 {f*12} -24Z','#b4573f')+L(f'M{f*20} -18 q{f*9} 6 {f*8} 20','#dc8d70',3) for f in(-1,1))
O['eyeball']=LL('M14 8 q12 4 18 14','#e79aa4',5)+C(0,0,26,'#fbf7ec')+C(-7,-2,13,'#4f8f8a')+C(-7,-2,6.5,INK,0)+C(-11,-7,3.4,'#fff',0)+L('M24 -6 q-8 0 -10 -6 M23 8 q-8 2 -11 -2 M12 22 q-2 -7 -6 -8','#d0485a',1.9)
O['tongue']=P('M-16 -30 C-24 0 -18 32 0 34 C18 32 24 0 16 -30 Q0 -22 -16 -30Z','#e3707e')+L('M0 -20 V18','#a93b50',2.6)+''.join(C(x,y,1.5,'#f6b3b8',0) for x,y in((-9,-12),(9,-12),(-10,2),(10,2),(-8,16),(8,16)))
O['skull']=P('M-26 -8 C-28 -34 28 -34 26 -8 C27 4 18 8 16 12 L15 26 H-15 L-16 12 C-18 8 -27 4 -26 -8Z','#efe6cb')+EL(-10,-4,7.5,8.5,INK,0)+EL(10,-4,7.5,8.5,INK,0)+P('M0 5 l-4 7 h8Z',INK,1)+L('M-9 17 v8 M-3 17 v9 M3 17 v9 M9 17 v8',INK,2)+L('M-19 -16 q4 -9 12 -11','#fff',3,.9)
O['guts']=''.join(LL(d,'#eea2a0',8) for d in('M-22 24 V-18 Q-22 -26 -14 -26 H16 Q24 -26 24 -18 V12','M-10 -14 H8 Q14 -14 14 -8 Q14 -2 8 -2 H-6 Q-12 -2 -12 4 Q-12 10 -6 10 H8 Q14 10 14 16 Q14 24 4 24'))
O['hand']=''.join(LL(d,'#efe6cb',4.5) for d in('M-9 8 L-26 -8','M-6 2 L-13 -28','M-1 1 L-2 -34','M4 2 L9 -29','M8 5 L20 -20'))+''.join(C(x,y,3.4,'#efe6cb',2) for x,y in((-18,-1),(-10,-13),(-1.5,-16),(7,-13),(14,-8)))+P('M-11 6 Q0 -4 11 6 L8 20 H-8Z','#efe6cb')+LL('M-4 22 V38 M4 22 V38','#efe6cb',4)
O['rib']=LL('M0 -32 V32','#efe6cb',6)+''.join(LL(f'M0 {y} C{f*w} {y-6} {f*(w+6)} {y+10} {f*5} {y+13}','#efe6cb',3.4) for f in(-1,1) for y,w in((-26,20),(-15,28),(-3,30),(9,26)))
O['lips']=P('M-28 0 Q-14 -18 0 -8 Q14 -18 28 0 Q0 30 -28 0Z','#a8182c')+P('M-20 0 Q0 4 20 0 Q0 12 -20 0Z','#fffaf0',2)
# ---- the four suits
def jar(x,y,h=60,c='#9cc7c0',what='',k=.62,lid='#c79a5c',r=0,open_=False,fill=.72,wr=0):
    "a specimen jar standing at x,y; 100 tall when h=100"
    w=36; top='' if open_ else RC(-25,-100,50,15,lid,5)+L('M-19 -94 H12','#fff',3,.35)
    lq=-84+(1-fill)*80
    s=f'<path d="M-24 -84 H24 Q{w} -80 {w} -66 V-10 Q{w} 0 {w-10} 0 H-{w-10} Q-{w} 0 -{w} -10 V-66 Q-{w} -80 -24 -84Z" fill="#f4fbff" fill-opacity=".55"/><path d="M-{w-1} {max(lq,-70):.0f} q{w/2} 6 {w-1} 0 t{w-1} 0 V-10 Q{w} 0 {w-10} 0 H-{w-10} Q-{w} 0 -{w-1} -10Z" fill="{c}" fill-opacity=".82"/>'
    inside=at(O[what],0,-38,k,wr) if what in O else what
    s+=inside+f'<path d="M-24 -84 H24 Q{w} -80 {w} -66 V-10 Q{w} 0 {w-10} 0 H-{w-10} Q-{w} 0 -{w} -10 V-66 Q-{w} -80 -24 -84Z" fill="none" stroke="{INK}" stroke-width="3.6" stroke-linejoin="round"/>'+L('M-27 -66 V-26','#fff',5,.75)+L('M-27 -16 V-15','#fff',5,.75)+C(18,-20,2.4,'#fff',0).replace('/>',' opacity=".7"/>')+C(22,-30,1.7,'#fff',0).replace('/>',' opacity=".7"/>')
    if open_: s+=EL(0,-85,25,5,'#dff0f4',3)
    return at(s+top,x,y,h/100,r)
def glow(x,y,r,c='#ffcf6a',o=.5): return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="url(#glow)" opacity="{o}"/>' if c=='#ffcf6a' else f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{c}" opacity="{o*.5}"/>'
def lantern(x,y,h=50,r=0,lit=True,hang=False,c='#b5803a'):
    "a hand lantern standing at x,y (or hanging from x,y)"
    s=(glow(0,-40,74,o=.75) if lit else '')+L('M-15 -66 C-20 -104 20 -104 15 -66',INK,6)+L('M-15 -66 C-20 -104 20 -104 15 -66','#8a8f98',2.4)+P('M-20 -8 H20 L24 0 H-24Z',c)+RC(-16,-60,32,52,'#ffe9a6' if lit else '#6b6f7c',3)+(P('M0 -46 C10 -34 11 -24 0 -16 C-11 -24 -10 -34 0 -46Z','#f0852e',2)+P('M0 -32 C4 -26 4 -22 0 -19 C-4 -22 -4 -26 0 -32Z','#fff3c4',0) if lit else L('M0 -16 v-8',INK,3))+L('M-6 -58 V-10 M6 -58 V-10' if 0 else 'M-16 -34 H-13 M13 -34 H16',INK,2)+P('M-22 -60 H22 L12 -74 H-12Z',c)+RC(-6,-82,12,9,c,2)+L('M-11 -53 V-40','#fff',3,.8)
    return at(s,x,y+(h*.96 if hang else 0),h/100,r)
def lancet(x,y,h=70,r=0,c='#6a3d8a'):
    "a surgeon's lancet, point up, its middle at x,y"
    s=P('M0 -50 C9 -38 10 -18 8 4 H-5 V-34Z','#dfe5ee')+L('M4 -34 C6 -22 5 -12 4 0','#fff',2.4)+RC(-8,3,18,6,'#c9a24a',2)+P('M-6 9 H8 L10 42 Q9 50 1 50 Q-7 50 -8 42Z',c)+C(1,17,1.9,'#e6cf8a',0)+C(1,29,1.9,'#e6cf8a',0)+C(1,41,1.9,'#e6cf8a',0)
    return at(s,x,y,h/100,r)
def dime(x,y,r=18,a=0):
    bx,by,w,h,s=CAST['dime']; k=2*r/w
    return f'<g transform="translate({x:.1f} {y:.1f}) rotate({a}) scale({k:.4f}) translate(-50 -50)">{s.replace("#c7c9cc","#d4d8de").replace("Georgia,serif","IMFell")}</g>'
# ---- creatures
def tentacle(pts,w0=26,w1=5,c='#8a3f8f',c2='#c98ad0',side=1,n=60):
    "a tapering arm through the points, suckers along one side"
    def cr(a,b,cc,d,t): return [.5*((2*b[i])+(-a[i]+cc[i])*t+(2*a[i]-5*b[i]+4*cc[i]-d[i])*t*t+(-a[i]+3*b[i]-3*cc[i]+d[i])*t**3) for i in(0,1)]
    q=[pts[0]]+list(pts)+[pts[-1]]; S=[cr(*q[i:i+4],j/14) for i in range(len(pts)-1) for j in range(14)]+[list(pts[-1])]
    l=[];r=[];su=''
    acc=0
    for i,(x,y) in enumerate(S):
        a,b=S[max(0,i-1)],S[min(len(S)-1,i+1)]; dx,dy=b[0]-a[0],b[1]-a[1]; m=math.hypot(dx,dy) or 1; nx,ny=-dy/m,dx/m; t=i/(len(S)-1); w=(w0*(1-t)**.85+w1)/2
        l.append((x+nx*w,y+ny*w)); r.append((x-nx*w,y-ny*w)); acc+=math.hypot(x-a[0],y-a[1])
        if acc>w*1.25 and .02<t<.97: acc=0; su+=f'<circle cx="{x+side*nx*w*.62:.1f}" cy="{y+side*ny*w*.62:.1f}" r="{max(1.2,w*.36):.1f}" fill="#f0cdea" stroke="#5f2463" stroke-width="{max(.8,w*.11):.1f}"/>'
    e=S[-1]; d='M'+' L'.join(f'{x:.1f} {y:.1f}' for x,y in l)+f' A{w1/2+.5} {w1/2+.5} 0 0 0 {r[-1][0]:.1f} {r[-1][1]:.1f} L'+' L'.join(f'{x:.1f} {y:.1f}' for x,y in r[::-1])+'Z'
    hi='M'+' L'.join(f'{x-side*(x-a)*.45 if 0 else a+(x-a)*.35:.1f} {b+(y-b)*.35:.1f}' for (x,y),(a,b) in zip(S[2:-6],(r if side>0 else l)[2:-6]))
    return P(d,c)+L(hi,c2,max(2,w0*.09),.8)+su
def canary(x,y,h=34,sing=False,flip=False,r=0):
    s=P('M26 2 L50 14 L46 22 L22 14Z','#d9a21c')+P('M-22 -10 C-26 -34 4 -38 10 -18 C24 -12 34 4 26 16 C14 30 -14 26 -20 8 C-22 2 -22 -4 -22 -10Z','#f7cf3f')+P('M2 -4 C16 -6 28 4 30 14 C16 20 2 14 2 -4Z','#e0a826')+L('M10 4 q8 0 13 6','#a8741a',2)+C(-10,-17,3.3,INK,0)+C(-11,-18.4,1.1,'#fff',0)+(P('M-22 -18 L-37 -23 L-24 -12Z','#ef8a35',2)+P('M-23 -11 L-34 -6 L-21 -5Z','#ef8a35',2) if sing else P('M-22 -17 L-35 -12 L-22 -7Z','#ef8a35',2))+C(-15,-8,3,'#f2a06a',0)+L('M-2 25 v10 m-5 0 h9 M9 24 v11 m-5 0 h9',INK,2.6)
    return at(s,x,y-h*.48,h/74,r,-1 if flip else 1)
def note(x,y,k=1,c=INK): return at(L('M4 0 V-18 L14 -21 V-4',c,2.4)+EL(1,0,4,3,c,0)+EL(11,-4,4,3,c,0),x,y,k)
def bird(x,y,h,flip=False,r=0): return who('raven-only',x,y,h,r,flip)
def crowfly(x,y,k=1,r=0,f=1):
    s=P('M-8 2 C-30 -40 -70 -44 -86 -34 L-70 -30 L-80 -20 L-62 -20 L-68 -8 L-50 -10 L-50 2 L-32 0 L-20 14Z','#2b2a38')+P('M40 8 L66 2 L64 12 L70 20 L44 20Z','#1d1c27')+P('M-40 10 C-36 -6 -20 -4 -12 0 C10 -8 36 0 46 12 C30 26 -6 30 -24 22 C-34 20 -40 18 -40 10Z','#1d1c27')+P('M-38 6 L-60 12 L-37 16Z','#6a6470',2)+C(-29,7,3,'#f2c23e',0)+P('M-2 4 C6 -40 40 -60 62 -56 L48 -48 L60 -42 L44 -38 L54 -28 L38 -26 L42 -14 L26 -14 L16 8Z','#35344a')
    return at(s,x,y,k,r,f)
def snake(pts,w=9,c='#5f8f4a',head=1):
    d='M'+' '.join(f'{"C" if i==1 else ""}{x} {y}' for i,(x,y) in enumerate(pts)); return LL(d,c,w)+f'<path d="{d}" fill="none" stroke="#e6cf6a" stroke-width="{w*.35}" stroke-dasharray="3 7" stroke-linecap="round"/>'
def snakehead(x,y,r=0,k=1,c='#5f8f4a'): return at(L('M14 0 h8 l4 -3 m-4 3 l4 3','#c2263a',2)+P('M-10 -6 C-2 -11 14 -8 15 0 C14 8 -2 11 -10 6Z',c)+C(4,-3,2,INK,0)+C(4,3,2,INK,0),x,y,k,r)
def snail(x,y,h=60):
    s=P('M-52 0 C-56 -10 -48 -14 -40 -14 L40 -14 C44 -30 46 -40 54 -46 C66 -48 70 -34 66 -22 C62 -6 54 0 44 0Z','#c9a26a')+L('M52 -44 L46 -62 M60 -45 L66 -62',INK,4)+C(46,-64,4,'#fff',2)+C(66,-64,4,'#fff',2)+C(47,-64,1.6,INK,0)+C(67,-64,1.6,INK,0)+L('M56 -24 q5 3 9 -2',INK,2.2)+C(-6,-44,36,'#8a5a3a')+L('M-6 -44 m0 0 c6 -8 16 2 8 12 c-12 12 -30 -2 -24 -18 c8 -18 36 -16 42 4','#e6c48a',4.5)
    return at(s,x,y,h/82)
def beetle(x,y,k=1,r=0,c='#35705a'): return at(L('M-12 -8 l-12 -7 M-14 2 h-13 M-12 11 l-11 8 M12 -8 l12 -7 M14 2 h13 M12 11 l11 8 M-4 -22 l-6 -9 M4 -22 l6 -9',INK,3)+EL(0,3,14,19,c)+C(0,-17,8,'#26303a')+L('M0 -14 V21',INK,2)+L('M-8 -6 q-3 8 0 16','#9fd0b0',2.5),x,y,k,r)
def moth(x,y,h,r=0,o=1): return who('moth',x,y,h,r,o=o)
def bat(x,y,w,r=0): return who('bat',x,y+w*.3,w*.55,r)
# ---- places and weather
def star(x,y,r=6,c='#f6e7a8'): return f'<path transform="translate({x} {y}) scale({r/14:.3f})" d="M0 -14 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4Z" fill="{c}"/>'
def star8(x,y,r,c='#f8e7a0',c2='#e8b84a'): return f'<g transform="translate({x} {y})">'+''.join(f'<path transform="rotate({a}) scale({k})" d="M0 {-r} L{r*.16} 0 H{-r*.16}Z" fill="{f}" stroke="{INK}" stroke-width="{min(2,r*.07)/k:.2f}" stroke-linejoin="round"/>' for a,k,f in [(45+i*90,.62,c2) for i in range(4)]+[(i*90,1,c) for i in range(4)])+f'<circle r="{r*.18}" fill="#fff8dc"/></g>'
def stars(n,seed,w=246,h=200,c='#f6e7a8'): R=random.Random(seed); return ''.join(star(R.randint(6,w-6),R.randint(6,h),R.choice((1.8,2.4,3.4)),c) for _ in range(n))
def sun(x,y,r,c='#f5b93c',face=True):
    return ''.join(f'<path transform="translate({x} {y}) rotate({i*22.5})" d="M{-r*.17} {-r*1.12} L0 {-r*(1.75 if i%2 else 1.5)} L{r*.17} {-r*1.12}Z" fill="{"#ef8a35" if i%2 else c}" {K} stroke-width="2"/>' for i in range(16))+C(x,y,r,c)+(at(L('M-16 -6 q6 -7 12 0 M4 -6 q6 -7 12 0',INK,3)+L('M-9 8 q9 9 18 0',INK,3)+EL(-18,5,5,3.4,'#ef8a6a',0)+EL(18,5,5,3.4,'#ef8a6a',0),x,y,r/32) if face else '')
def moon(x,y,r,c='#f3e9c4',cres=False,face=False):
    if cres: return P(f'M{x+r*.5} {y-r*.866} A{r} {r} 0 1 0 {x+r*.5} {y+r*.866} A{r*.88} {r*.88} 0 1 1 {x+r*.5} {y-r*.866}Z',c)
    return C(x,y,r,c)+''.join(C(x+a*r,y+b*r,q*r,'#dccf9e',0) for a,b,q in((-.45,-.3,.16),(.4,.35,.2),(.35,-.5,.1),(-.3,.5,.12)))+(at(L('M-16 -5 q6 5 12 0 M4 -5 q6 5 12 0',INK,3)+L('M-5 11 q5 4 10 0',INK,3),x,y,r/32) if face else '')
def cloud(x,y,k=1,c='#eee8f2',o=1): return f'<g opacity="{o}">'+at(P('M-40 12 C-56 12 -54 -8 -38 -8 C-36 -26 -10 -28 -4 -14 C6 -26 30 -20 28 -4 C46 -6 48 12 34 12Z',c),x,y,k)+'</g>'
def hill(y,c,seed=0,amp=12,w=246,h=384): a=amp*math.sin(seed*2.1); return P(f'M-6 {y+a} C{w*.25} {y-amp-a} {w*.45} {y+amp} {w*.62} {y-a*.5} S{w*.9} {y-amp} {w+6} {y+a*.6} V{h+6} H-6Z',c)
def floor(y,c,line=None,n=5): return RC(-6,y,260,400-y,c)+(''.join(L(f'M-6 {y+(384-y)*(i/n)**1.5:.0f} H252',line,1.8,.6) for i in range(1,n)) if line else '')
def waves(y,c,c2,h=384,n=4): return RC(-6,y,260,h-y+6,c,0,2.6)+''.join(L(f'M{-20+(j%2)*18+i*36} {y+14+j*(h-y-10)/n:.0f} q9 -8 18 0 q9 8 18 0',c2,2.6,.8) for j in range(n) for i in range(8))
def grass(x,y,k=1,c='#3f5a34'): return at(L('M-7 0 q-2 -9 -6 -13 M0 0 v-17 M7 0 q2 -9 6 -13',c,2.6),x,y,k)
def bricks(x,y,w,h,c,m,bw=26,bh=13):
    s=RC(x,y,w,h,c,0,0)
    for j in range(int(h//bh)+1):
        s+=L(f'M{x} {y+j*bh} H{x+w}',m,1.4,.7)+''.join(L(f'M{x+i*bw+(bw/2 if j%2 else 0)} {y+j*bh} v{min(bh,h-j*bh)}',m,1.4,.7) for i in range(int(w//bw)+1) if i*bw+(bw/2 if j%2 else 0)<w)
    return s
_c=[0]
def clip(s,d): _c[0]+=1; return f'<clipPath id="k{_c[0]}"><path d="{d}"/></clipPath><g clip-path="url(#k{_c[0]})">{s}</g>'
def paper(c,c2,w=246,h=384): return RC(-6,-6,260,396,c,0,0)+''.join(at(P('M0 -13 C10 -6 10 6 0 13 C-10 6 -10 -6 0 -13Z','none',0)+L('M0 -12 C9 -5 9 5 0 12 C-9 5 -9 -5 0 -12 M0 12 v6',c2,2),12+i*32+(16 if j%2 else 0),16+j*38,1) for j in range(11) for i in range(9))
def curtain(c='#7a1f33',c2='#541424',w=40,h=384): 
    f=lambda s:P(f'M{-6 if s>0 else 252} -6 H{w if s>0 else 246-w} C{(w*.95) if s>0 else 246-w*.95} {h*.4} {(w*.5) if s>0 else 246-w*.5} {h*.6} {(w*.45) if s>0 else 246-w*.45} {h+6} H{-6 if s>0 else 252}Z',c)+''.join(L(f'M{(w*q) if s>0 else 246-w*q} 0 C{(w*q*.95) if s>0 else 246-w*q*.95} {h*.4} {(w*q*.55) if s>0 else 246-w*q*.55} {h*.6} {(w*q*.5) if s>0 else 246-w*q*.5} {h}',c2,3) for q in(.3,.65))
    return f(1)+f(-1)
def throne(x,y,w,h,c='#6b3f1e',c2='#8d2434'):
    return P(f'M{x-w/2} {y} V{y-h*.8} Q{x-w/2} {y-h} {x} {y-h*1.04} Q{x+w/2} {y-h} {x+w/2} {y-h*.8} V{y}Z',c)+P(f'M{x-w*.37} {y-h*.08} V{y-h*.76} Q{x-w*.34} {y-h*.9} {x} {y-h*.93} Q{x+w*.34} {y-h*.9} {x+w*.37} {y-h*.76} V{y-h*.08}Z',c2)+''.join(C(x+a*w*.25,y-b*h,2.6,'#e0b04a',1.6) for a in(-1,0,1) for b in(.3,.5,.7))+C(x-w/2,y-h*.82,7,'#e0b04a')+C(x+w/2,y-h*.82,7,'#e0b04a')
def crown(x,y,w=30,r=0,c='#f0bf45'): return at(P('M-20 8 L-24 -14 L-11 -4 L0 -20 L11 -4 L24 -14 L20 8Z',c)+C(-24,-16,3,'#c2263a',2)+C(0,-22,3.6,'#4f8f8a',2)+C(24,-16,3,'#c2263a',2)+L('M-17 3 H17','#fff',2.4,.6),x,y,w/46,r)
def table(y,c='#7a4a24',x=14,w=218): return RC(x,y,w,13,c,2)+RC(x+12,y+13,13,384-y,c,0)+RC(x+w-25,y+13,13,384-y,c,0)
def arch(x,y,w,h,c='#8f8698',c2='#5f5668',dark='#1c1626'):
    n=9; s=P(f'M{x-w/2-13} {y} V{y-h+w/2} A{w/2+13} {w/2+13} 0 0 1 {x+w/2+13} {y-h+w/2} V{y}Z',c)+P(f'M{x-w/2} {y} V{y-h+w/2} A{w/2} {w/2} 0 0 1 {x+w/2} {y-h+w/2} V{y}Z',dark)
    for i in range(1,n): a=math.pi*i/n; s+=L(f'M{x-w/2*math.cos(a):.1f} {y-h+w/2-w/2*math.sin(a):.1f} L{x-(w/2+13)*math.cos(a):.1f} {y-h+w/2-(w/2+13)*math.sin(a):.1f}',c2,2)
    k=y-h+w/2+18
    while k<y: s+=L(f'M{x-w/2-13} {k} h13 M{x+w/2} {k} h13',c2,2); k+=20
    return s
def house(x,y,k=1,c='#4b3a5a',lit='#ffd97a',r='#2c2438'):
    s=RC(-40,-70,80,70,c)+P('M-48 -70 L-34 -112 H34 L48 -70Z',r)+RC(16,-134,12,26,'#7a4a3a')+RC(-8,-28,16,28,'#8d2434',2)+''.join(RC(a,b,14,18,lit,2,2)+L(f'M{a+7} {b} v18 M{a} {b+9} h14',INK,1.6) for a in(-31,17) for b in(-60,-28))+RC(-7,-60,14,18,lit,2,2)+P('M-10 -84 L0 -98 L10 -84 V-76 H-10Z',lit,2)
    return at(s,x,y,k)
def grave(x,y,k=1,c='#8d8a98',t=''): return at(P('M-20 0 V-34 Q-20 -54 0 -56 Q20 -54 20 -34 V0Z',c)+at(O['skull'],0,-36,.3)+L('M-10 -19 H10 M-10 -12 H10 M-7 -5 H7','#5f5c6c',2),x,y,k)
def tree(x,y,k=1,c='#2c2230',f=1): return at(P('M-8 0 C-4 -30 -10 -60 -4 -90 C-16 -100 -34 -104 -46 -122 C-32 -114 -16 -112 -4 -104 C-4 -120 -10 -134 -20 -150 C-6 -138 2 -124 4 -108 C12 -116 24 -124 30 -144 C32 -124 20 -106 8 -94 C6 -60 4 -30 12 0Z',c),x,y,k,0,f)
def flower(x,y,h=50,c='#f0c030',leaf='#4f7f3f',k=1): return at(L(f'M0 0 C-4 {-h*.4} 4 {-h*.6} 0 {-h}',INK,5)+L(f'M0 0 C-4 {-h*.4} 4 {-h*.6} 0 {-h}',leaf,2.4)+P(f'M0 {-h*.35} q12 -12 18 -3 q-6 9 -18 3Z',leaf,2)+''.join(at(P('M0 0 C-7 -6 -5 -14 0 -15 C5 -14 7 -6 0 0Z',c,1.8),0,-h,1,a) for a in(0,90,180,270))+C(0,-h,4,'#a8621a',1.8),x,y,k)
def plant(x,y,k=1,f=1): return at(LL('M0 0 C-6 -30 8 -44 0 -64','#4f7f3f',5)+P('M0 -14 q-22 -12 -30 2 q14 12 30 -2Z M2 -30 q20 -14 30 0 q-14 12 -30 0Z','#5f9a4a',2.2)+P('M-4 -64 C-34 -58 -34 -96 -2 -94 L26 -86Z','#a8345a')+P('M-4 -64 C10 -50 30 -60 30 -74 L-2 -80Z','#8a2448')+''.join(P(f'M{a} {b} l5 -7 l4 8Z' if u else f'M{a} {b} l4 8 l5 -6Z','#fff',1.3) for a,b,u in((2,-74,1),(12,-72,1),(4,-89,0),(14,-87,0)))+C(-14,-82,3,'#f0cdea',0)+C(-20,-74,2.4,'#f0cdea',0),x,y,k,0,f)
def vine(d,c='#4f7f3f',n=0): return L(d,INK,6.4)+L(d,c,3.4)
def leaf(x,y,r=0,k=1,c='#5f9a4a'): return at(P('M0 0 C-9 -7 -8 -19 0 -25 C8 -19 9 -7 0 0Z',c,2)+L('M0 -3 V-17','#2f5a34',1.5),x,y,k,r)
def rays(x,y,r,c,n=18,o=.35): return f'<g opacity="{o}">'+''.join(f'<path transform="translate({x} {y}) rotate({i*360/n})" d="M0 0 L{r*math.tan(math.pi/n/1.9):.1f} {-r} H{-r*math.tan(math.pi/n/1.9):.1f}Z" fill="{c}"/>' for i in range(n))+'</g>'
def infinity(x,y,k=1,c='#f6e7a8'): d='M0 0 C12 -20 34 -14 34 0 C34 14 12 20 0 0 C-12 -20 -34 -14 -34 0 C-34 14 -12 20 0 0'; return at(L(d,INK,9)+L(d,c,5),x,y,k)
def rain(seed=1,c='#9ab0d8',n=50): R=random.Random(seed); return ''.join(L(f'M{x} {y} l-5 15',c,2,.7) for x,y in((R.randint(0,250),R.randint(0,370)) for _ in range(n)))
def snow(seed=1,n=60): R=random.Random(seed); return ''.join(C(R.randint(2,244),R.randint(2,380),R.choice((1.4,2,2.8)),'#fff',0) for _ in range(n))
def bolt(x,y,k=1,r=0): return at(P('M10 -60 L-22 4 H-2 L-14 60 L26 -14 H6 L24 -60Z','#f7cf3f'),x,y,k,r)
def gear(x,y,r,n,c='#b5803a',hole=.4):
    p=[]
    for i in range(n):
        for da,rr in((-.30,1),(-.18,1.16),(.18,1.16),(.30,1)): a=2*math.pi*(i+da)/n; p.append((x+r*rr*math.cos(a),y+r*rr*math.sin(a)))
    return P('M'+' L'.join(f'{a:.1f} {b:.1f}' for a,b in p)+'Z',c)+C(x,y,r*hole,INK,0)
def coffin(x,y,w,h,c='#6b3f1e',r=0): return at(P(f'M{-w*.5} {-h*.28} L{-w*.34} {-h*.5} H{w*.42} L{w*.5} {-h*.3} V{h*.3} L{w*.42} {h*.5} H{-w*.34} L{-w*.5} {h*.28}Z',c),x,y,1,r)
def drape(x,y,w,c='#8d2434',h=22): n=3; return ''.join(P(f'M{x+i*w/n} {y} Q{x+(i+.5)*w/n} {y+h*2} {x+(i+1)*w/n} {y}Z',c) for i in range(n))
def garland(x0,y0,x1,y1,sag=26,c='#4f7f3f'): 
    s=vine(f'M{x0} {y0} Q{(x0+x1)/2} {max(y0,y1)+sag*2} {x1} {y1}',c)
    for i in range(1,8): t=i/8; X=(1-t)**2*x0+2*t*(1-t)*(x0+x1)/2+t*t*x1; Y=(1-t)**2*y0+2*t*(1-t)*(max(y0,y1)+sag*2)+t*t*y1; s+=leaf(X,Y,160 if i%2 else 200,.7)+(C(X,Y,4.6,'#c2263a',2) if i%2==0 else '')
    return s
def pot(x,y,k=1,c='#b0603a'): return at(P('M-16 -26 H16 L11 0 H-11Z',c)+RC(-19,-33,38,9,c,2),x,y,k)
def teacup(x,y,k=1,c='#e9e4f2'): return at(L('M15 -14 q12 -2 9 7 q-3 7 -13 5',INK,5)+L('M15 -14 q12 -2 9 7 q-3 7 -13 5',c,2)+P('M-17 -18 H17 C17 -4 9 0 0 0 C-9 0 -17 -4 -17 -18Z',c)+L('M-10 -10 h20','#8d2434',2),x,y,k)
# the raven without its perch
_b=CAST['raven']; import re
CAST['raven-only']=CAST['raven'][:]
def verdigris(x,y,h):
    "the fortune teller herself, from the Roku"
    import importlib.util,sys
    sp=importlib.util.spec_from_file_location('mo',H+'/../make_oracle.py'); m=importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
    inn=lambda s:re.search(r'<svg[^>]*>(.*)</svg>',s,re.S)[1]
    s=f'<svg x="305" y="158" width="340" height="440" overflow="visible">{inn(m.HAIRBACK)}{inn(m.MOUTH)}{inn(m.EYES)}{inn(m.JAW)}{inn(m.HEAD)}</svg>'
    return at(f'{m.BODY}<svg x="275" y="512" width="400" height="290" overflow="visible">{inn(m.BUST)}</svg>{s}',x-475*h/640,y-770*h/640,h/640)
DEFS='<radialGradient id="glow"><stop offset="0" stop-color="#ffd97a" stop-opacity=".95"/><stop offset=".45" stop-color="#ffb84a" stop-opacity=".4"/><stop offset="1" stop-color="#ffb04a" stop-opacity="0"/></radialGradient>'

def hold(pts,w0,w1,thing,front):
    "the Lodger holding something: the whole arm, the thing, then the part of the arm that comes round the front"
    t=tentacle(pts,w0,w1,side=-1); return t+thing+clip(t,front)
