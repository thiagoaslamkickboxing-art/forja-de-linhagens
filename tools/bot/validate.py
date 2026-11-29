from esc_common import *
EM={int(k):v for k,v in json.load(open("esc_mult.json")).items()}
jobs=[job(lg,EM[lg],p,200,seed0=150000) for p in ("ini","ref","vet") for lg in range(1,16)]
out=run(jobs,"val");R={}
for j,o in zip(jobs,out): R[j["id"]]=o
json.dump({"EM":EM,"R":R},open("val_out.json","w"))
print("liga mult  ini   ref   vet   (muralha ref)")
for lg in range(1,16):
  g=lambda p:R[f"L{lg}_{p}_{EM[lg]:.3f}"]
  print(lg,EM[lg],"  ".join(f"{g(p)['win']:.2f}" for p in ("ini","ref","vet")),f"{g('ref')['wallLeft']:.2f}",g('vet')['god'])
