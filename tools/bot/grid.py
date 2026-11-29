from esc_common import *
M=[0.6,1.0,1.6,2.5,4,6.3,10,16]
jobs=[job(lg,m,"ref",60) for lg in range(1,16) for m in M]
out=run(jobs,"grid");G={}
for j,o in zip(jobs,out): G.setdefault(j["id"].split("_")[0],[]).append((j["esc"]["mult"],o["win"]))
json.dump(G,open("grid_out.json","w"))
for k,v in G.items(): print(k," ".join(f"{m}:{w:.2f}" for m,w in v))
