"""The film's pictures from karsh_portrait/assets into render/public/karsh_portrait (both git-ignored). Run from 03_shorts/."""
import numpy as np
from pathlib import Path
from PIL import Image, ImageFilter
A,P=Path('karsh_portrait/assets'),Path('render/public/karsh_portrait'); P.mkdir(exist_ok=True)
def save(im,n,h=None):
    im=im.convert('RGB')
    if h and im.height>h: im=im.resize((round(im.width*h/im.height),h),Image.LANCZOS)
    im.save(P/n,quality=90); print(n,im.size,(P/n).stat().st_size//1024,'KB')
big=Image.open(A/'lion_big.jpg'); print('lion',big.size)
save(big,'lion.jpg',2700); save(Image.open(A/'churchill_smile_1941.jpg'),'smile.jpg'); save(Image.open(A/'road_1922.jpg'),'road.jpg',2300); save(Image.open(A/'caravan_1922.jpg'),'caravan.jpg')
save(Image.open(A/'pier2.webp'),'pier.jpg'); save(Image.open(A/'declaration.webp'),'declaration.jpg'); save(Image.open(A/'nakash.jpg'),'family.jpg'); save(Image.open(A/'karsh_self_1933.webp'),'karsh1938.jpg'); save(Image.open(A/'parents_aci.webp'),'father.jpg'); save(Image.open(A/'churchill_commons.jpg'),'speech.jpg'); save(Image.open(A/'note5_back.jpg'),'note5.jpg')
for o,n in (('casals_1954.jpg','casals_back.jpg'),('casals_b.jpg','casals_play.jpg'),('casals_c.jpg','casals_face.jpg'),('castro_a.jpg','castro.jpg'),('castro_b.jpg','castro_eyes.jpg'),('hem_a.jpg','hemingway.jpg'),('karsh_hem.jpg','both.jpg'),('keller_a.jpg','keller.jpg'),('negative.webp','negative.jpg')): save(Image.open(A/o),n,2000)
def disc(im,box,n,lift=0):
    """A coin cut out of its picture: its circle touches the edges of a square; outside, the rim's own grey."""
    c=im.convert('RGB').crop(box).resize((1200,1200),Image.LANCZOS); a=np.asarray(c).astype(float); y,x=np.mgrid[0:1200,0:1200]; r=np.hypot(x-599.5,y-599.5); a[r>592]=np.median(a[(r>560)&(r<590)],axis=0); a=np.clip((a-a.min())/(np.percentile(a,99.5)-a.min()),0,1)**lift*255 if lift else a; a=a.mean(2,keepdims=True).repeat(3,2) if lift else a; save(Image.fromarray(a.astype('uint8')),n)
def bounds(im,x0,x1,bg):
    a=np.asarray(im.convert('RGB')).astype(int)[:,x0:x1]; m=(np.abs(a-bg).sum(2)>60); xs=np.where(m.mean(0)>.02)[0]; ys=np.where(m.mean(1)>.02)[0]; return x0+xs[0],ys[0],x0+xs[-1]+1,ys[-1]+1
o=Image.open(A/'ottoman_20_kurus_1916.png'); print(o.mode,o.size)
if o.mode=='RGBA': bgd=Image.new('RGBA',o.size,'white'); bgd.alpha_composite(o); o=bgd
bg=np.asarray(o.convert('RGB'))[2,2].astype(int); L,R=bounds(o,0,o.width//2,bg),bounds(o,o.width//2,o.width,bg); print(bg,L,R); disc(o,L,'ott_a.jpg',.62); disc(o,R,'ott_b.jpg',.62)
c=Image.open(A/'coin_reverse_2019.png'); print(c.mode,c.size)
if c.mode in('RGBA','P','LA'):
    c=c.convert('RGBA'); al=np.asarray(c)[:,:,3]; ys,xs=np.where(al>200); b=(xs.min(),ys.min(),xs.max()+1,ys.max()+1); w=Image.new('RGBA',c.size,(150,150,150,255)); w.alpha_composite(c); c=w
else: b=bounds(c,0,c.width,np.array([255,255,255]))
print('coin box',b); disc(c,b,'coin2019.jpg')
