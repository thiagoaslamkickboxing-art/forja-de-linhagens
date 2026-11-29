# Simulação da subida na Escalada com as taxas medidas pelo bot (val_out.json)
import json,random
V=json.load(open("val_out.json"));EM={int(k):v for k,v in V["EM"].items()};R=V["R"]
ENTRY=[0,60,120,180,280,380,480,630,780,930,1130,1330,1530,1830,2130]
WIN,LOSS,FLOOR=30,20,6
def lg_of(p): return max(i+1 for i,e in enumerate(ENTRY) if p>=e)
def sim(prof,ppd,days=60,seeds=400):
  P={k:R[f"L{k}_{prof}_{EM[k]:.3f}"] for k in range(1,16)}
  reach={6:[],9:[],12:[],15:[]};final=[]
  for sd in range(seeds):
    rnd=random.Random(sd);pts=0;got={}
    for d in range(1,days+1):
      for _ in range(ppd):
        l=lg_of(pts);o=P[l]
        if rnd.random()<o["win"]: pts+=WIN+round(10*o["wallLeft"])
        else:
          np=pts-LOSS
          if l<=FLOOR: np=max(np,ENTRY[l-1])
          pts=max(0,np)
        for t in reach:
          if t not in got and lg_of(pts)>=t: got[t]=d
    for t in reach: reach[t].append(got.get(t))
    final.append(lg_of(pts))
  med=lambda a:(sorted(x if x is not None else 999 for x in a)[len(a)//2])
  final.sort()
  return {t:(med(v) if med(v)<999 else ">%d"%days) for t,v in reach.items()},final[len(final)//2],final[len(final)//10],final[len(final)*9//10]
for prof in ("ini","ref","vet"):
  for ppd in (4,10,20):
    r,m,p10,p90=sim(prof,ppd)
    print(f"{prof:3} {ppd:2}/dia  dias até liga 6/9/12/15: {r[6]}/{r[9]}/{r[12]}/{r[15]}   liga no dia 60: mediana {m} (p10 {p10}, p90 {p90})")
