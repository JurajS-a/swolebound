# npz -> compact JSON (base64 int16) for the JS renderer
import numpy as np,json,base64,sys
d=np.load(sys.argv[1]);BI=d['body'];NB=len(BI);RM=np.full(BI.max()+1,65535);RM[BI]=np.arange(NB)
F=json.load(open(sys.argv[3]));b64=lambda a:base64.b64encode(a.tobytes()).decode()
quads=np.array([[RM[i] for i in f] if len(f)==4 else [RM[i] for i in f+[f[-1]]] for f,g in zip(F['faces'],F['groups']) if g=='body'],dtype=np.uint16)
S=1500
out=dict(n=NB,scale=S,pos=b64(np.round(d['posed'][BI]*S).astype(np.int16)),quads=b64(quads),morph={})
for k in d.files:
    if k.startswith('m_'):
        L=[]
        idx=np.where(np.abs(d[k][:,BI]).max((0,2))>2e-3)[0].astype(np.uint16)
        out['morph'][k[2:]]=dict(idx=b64(idx),d=[b64(np.round(d[k][j][BI][idx]*S).astype(np.int16)) for j in range(3)])
q=lambda a:b64(np.clip(np.round(a[BI]*100),-127,127).astype(np.int8))
out['attr']={k:q(d[k]) for k in('al','ft','ct','lt','head','neck','hand','foot','arm','fore','leg','calf','trunk','front')}
out['attr'].update({'r_'+k[2:]:q(d[k]) for k in d.files if k.startswith('r_')})
r=d['rest'];out['restY']=b64(np.round(r[BI,1]*S).astype(np.int16));out['restX']=b64(np.round(r[BI,0]*S).astype(np.int16));out['restZ']=b64(np.round(r[BI,2]*S).astype(np.int16))
out['hipy']=float(d['hipy']);out['shy']=float(d['shy'])
json.dump(out,open(sys.argv[2],'w'));import os;print(os.path.getsize(sys.argv[2]))
