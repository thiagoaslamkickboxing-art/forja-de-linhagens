# valida a Escalada implementada (startPhase({mode:"esc"})) nas ligas 1, 9 e 15, perfil ref
import json,subprocess,os
from esc_common import PROF
E_=[0,120,240,360,560,760,960,1260,1560,1860,2260,2660,3060,3660,4260]
jobs=[]
for lg in (1,9,15):
  p=PROF["ref"];jobs.append({"id":f"L{lg}","escPts":E_[lg-1],"r":0,"n":200,"lv":p["lv"],"plvl":p["plvl"],"gods":p["gods"],"owned":p["owned"],"deck":"auto","keep":12,"seed0":300000})
K=4;parts=[[dict(j,n=50,seed0=j["seed0"]+i*50,id=j["id"]) for j in jobs] for i in range(K)];procs=[]
for i,pt in enumerate(parts):
  f=f"_r{i}.json";json.dump({"jobs":pt},open(f,"w"))
  procs.append(subprocess.Popen(["node",os.path.join(os.path.dirname(os.path.abspath(__file__)),"bot.js"),f],stdout=subprocess.PIPE,env={**os.environ,"GAME_URL":"http://localhost:8766/index.html"}))
agg={}
for pr in procs:
  for o in json.loads(pr.communicate()[0])["out"]:
    a=agg.setdefault(o["id"],[0,0,0]);a[0]+=o["n"];a[1]+=round(o["win"]*o["n"]);a[2]+=o["err"]
for k,(n,w,e) in agg.items(): print(k,"n",n,"vitória",round(w/n,3),"erros",e)
