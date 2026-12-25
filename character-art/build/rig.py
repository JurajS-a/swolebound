# adds the skeleton to a packed body: rig.py <male|female> <in.json> <out.json>
import json,sys,base64,numpy as np
x,i,o=sys.argv[1:];j=json.load(open(i));r=json.load(open(x+'.rig.json'));w=np.load(x+'.rw.npy');n=j['n'];assert len(w)==n
pos=np.frombuffer(base64.b64decode(j['pos']),np.int16).reshape(-1,3);d=np.load(x+'.npz');q=np.round(d['posed'][d['body']]*j['scale']).astype(np.int16);print(x,'pos diff',np.abs(pos.astype(int)-q).max())
w=w/np.maximum(w.sum(1,keepdims=True),1e-9);k=np.argsort(-w,1)[:,:4];v=np.take_along_axis(w,k,1);print('lost weight',(1-v.sum(1)).max());v=np.round(v/v.sum(1,keepdims=True)*255).astype(np.uint8)
b=lambda a:base64.b64encode(a.tobytes()).decode()
r['T']=[[round(e,5) for e in sum(t,[])] for t in r['T']];r['J']={a:[round(e,4) for e in p] for a,p in r['J'].items()}
r['bi']=b(k.astype(np.uint8));r['bw']=b(v);j['rig']=r;json.dump(j,open(o,'w'))
