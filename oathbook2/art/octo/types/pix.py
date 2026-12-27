# pix.py name colours : hi-res picture + depth -> small sprite
import sys,numpy as np
from PIL import Image,ImageFilter
def pix(n,cols=40,k=8,gain=1.25,gam=.9,sat=1.12,sharp=.9,line=.45,far=.0,edge=.34,th=.018):
    hi=Image.open(n+'_hi.png').convert('RGBA'); a=np.asarray(hi).astype(float)/255; A=a[...,3]; rgb=a[...,:3]
    f=lambda x,r:np.asarray(Image.fromarray((np.clip(x,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float)/255
    pre=rgb*A[...,None]; bl=f(pre,k*1.3)/np.maximum(f(A,k*1.3),.05)[...,None]; r=np.clip(rgb+(rgb-bl)*sharp,0,1)      # small forms become clearer
    H,Wd=A.shape[0]//k,A.shape[1]//k; cell=lambda x:x.reshape(H,k,Wd,k,-1).transpose(0,2,1,3,4).reshape(H,Wd,k*k,-1)
    ca=cell(A)[...,0]; cr=cell(r); cov=ca.mean(2); m=np.where(cov>.45)
    out=np.zeros((H,Wd,3)); lum=lambda q:q@np.array([.3,.6,.1])
    on=cov>.45
    for y,x in zip(*m):
        w=ca[y,x]>.5; q=cr[y,x][w]; l=lum(q); o=np.argsort(l); q=q[o]; j=len(q); med=q[j//4:max(j//4+1,3*j//4+1)].mean(0); mean=q.mean(0); c=med*.6+mean*.4
        hi_=q[int(j*.9):].mean(0); lo_=q[:max(1,j//5)].mean(0); dh=lum(hi_)-lum(c); dl=lum(c)-lum(lo_); c=c*.7+hi_*.3 if dh>.22 and dh>dl else c*.5+lo_*.5 if dl>.1 else c; out[y,x]=c
    g=lum(out); out=g[...,None]+(out-g[...,None])*sat; out=np.maximum(out,0)**gam*gain; out=np.where(out>.62,.62+(out-.62)*.55,out)
    z=np.asarray(Image.open(n+'_hi_z.png')).astype(float); z=z if z.ndim==2 else z[...,0]; z/=z.max() if z.max()>255 else 255.; zc=np.where(ca>.5,cell(z)[...,0],np.nan)
    import warnings; warnings.simplefilter('ignore'); zm=np.nanmedian(zc,2)
    zz=np.nan_to_num(zm,nan=np.nanmedian(zm)); q0,q1=np.nanpercentile(zm,[15,90]); F=np.clip(1.06-far*(zz-q0)/(q1-q0+1e-6),.25,1.1); out=out*F[...,None]
    P=lambda y,x:0<=y<H and 0<=x<Wd and on[y,x]
    res=out.copy()
    for y,x in zip(*m):
        near=[zm[y+b,x+c] for b,c in((0,1),(0,-1),(1,0),(-1,0)) if P(y+b,x+c)]
        if near and zm[y,x]-min(near)>th: res[y,x]=out[y,x]*line                                  # what lies behind a limb sinks into shadow
        up,dn,lf,rt=P(y-1,x),P(y+1,x),P(y,x-1),P(y,x+1); L=lum(out[y,x])
        if not dn or not lf: res[y,x]=np.minimum(res[y,x],out[y,x]*(edge if L<.5 else .55))
        elif not rt: res[y,x]=np.minimum(res[y,x],out[y,x]*.62)
        elif not up: res[y,x]=np.minimum(res[y,x],out[y,x]*(.95 if L>.25 else .5))
    v=res[on]; dark=lum(v)<.2; v=v+dark[:,None]*np.array([.0,.0,.008]); v=np.clip(v,.035,1)                                            # shadows lean to blue
    rng=np.random.default_rng(3); lab=v**.6; C=lab[rng.choice(len(lab),min(cols,len(lab)),False)]
    for _ in range(25):
        d=((lab[:,None]-C[None])**2).sum(2); i=d.argmin(1); C=np.array([lab[i==j].mean(0) if (i==j).any() else C[j] for j in range(len(C))])
    q=np.zeros((H,Wd,4),'uint8'); q[on,:3]=(np.clip(C[i],0,1)**(1/.6)*255).round(); q[on,3]=255
    im=Image.fromarray(q).copy()
    # loose single pixels go
    p=im.load()
    for y in range(H):
        for x in range(Wd):
            if p[x,y][3] and sum(P(y+b,x+c) for b in(-1,0,1) for c in(-1,0,1))<=2: p[x,y]=(0,0,0,0)
    return im.crop(im.getbbox())
if __name__=='__main__':          # pix.py settings.json name...
    import json; O=json.load(open(sys.argv[1]))
    for n in sys.argv[2:]: j=pix(n,**O.get(n,{})); j.save(n+'.s.png'); print(n,j.size)
