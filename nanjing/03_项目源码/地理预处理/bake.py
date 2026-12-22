from PIL import Image,ImageFilter
import numpy as np, json,struct,math,collections
from scipy.ndimage import gaussian_filter as blur, minimum_filter as low,map_coordinates as interp
def read(t):return np.asarray(Image.open('../山水文脉/raw/'+str(t)+'.tif'))
A=np.vstack([np.hstack([read(j*1000+i)for i in (118,119)])for j in (32,31)])
A=np.maximum(0,np.minimum(A,750))
def sample(a,x,z):
 u,v=np.broadcast_arrays((1.96*0+.96+z/111.1)*3600,(.78+x/94.36)*3600)
 return interp(a,[u,v],order=1,mode='nearest')
# Remove small roof and canopy peaks before placing building solids.
def grid(a):
 return np.concatenate((np.linspace(-a,-16,int((a-16)/.39),endpoint=False),np.linspace(-16,16,448,endpoint=False),np.linspace(16,a,1+int((a-16)/.39))))
X=grid(60);Z=grid(96);Z=Z[(Z>=-80)]
base=blur(low(A,size=5),1.1)
ground=blur(sample(base,X[None,:],Z[:,None]),.56)
np.rint(ground*10).astype('<u2').tofile('ground.bin')
json.dump([X.round(6).tolist(),Z.round(6).tolist()],open('grid.json','w'))
def terrain(x,z):
 u=np.interp(x,X,np.arange(len(X)));v=np.interp(z,Z,np.arange(len(Z)))
 return interp(ground,[v,u],order=1,mode='nearest')
ff=json.load(open('foot.json'));x,z=np.array([r[:2]for r in ff]).T;gh=terrain(x,z);dh=sample(A,x,z)-sample(base,x,z)
data=bytearray();stats=collections.Counter()
for j,(_,_,h,typ,area,r)in enumerate(ff):
 if not h:h=min(66,max(5.5,dh[j]+3.2))
 n=len(r)//2
 if max(abs(q-r[i%2])for i,q in enumerate(r))>3000 or n<3:continue
 data.extend(struct.pack('<BBiiHH',n,typ,r[0],r[1],int(h*10),int(gh[j]*10)))
 data.extend(struct.pack('<'+'h'*(len(r)-2),*[q-r[i%2] for i,q in enumerate(r)if i>=2]))
 stats[str(typ)]+=1
open('blocks.bin','wb').write(data)
print(stats,len(data),ground.shape,flush=True)
del ff
for pre in ['all','core']:
 images=[Image.open(pre+str(i)+'.png')for i in range(4)]
 w,h=images[0].size
 x0,z0,span=(-60,-80,120) if pre=='all'else (-16,-16,32)
 elevation=np.zeros((h,w),np.float32)
 for j in range(0,h,180):
  elevation[j:j+180]=sample(A,(np.arange(w)[None,:]+.5)*span/w+x0,(np.arange(j,min(j+180,h))[:,None]+.5)*span/w+z0)
 e=blur(elevation,2.5 if pre=='core'else .7)
 gy,gx=np.gradient(e,span*1000/w)
 red=119+np.clip((gy-gx)*150,-77,81)+np.clip((elevation-e)*1.6,-14,14)
 # Elevation isolines
 red+=np.where((e>58)&((e%40)<1.6),24,0)
 def img(a):return Image.fromarray(np.uint8(np.clip(a,0,255)))
 def pix(i,rad=0):
  v=images[i];return np.asarray(v.filter(ImageFilter.GaussianBlur(rad))if rad else v,dtype=np.float32)
 R=img(red);G=img(.73*pix(0)+.15*pix(0,2)+.12*pix(0,9))
 B=img(pix(2)*.76+pix(2,2)*.54+pix(2,7)*.42)
 alpha=img(150-.34*pix(1)+.26*pix(3)+.25*pix(3,4))
 Image.merge('RGBA',(R,G,B,alpha)).save(pre+'.png',compress_level=5)
 print(pre,flush=True)
