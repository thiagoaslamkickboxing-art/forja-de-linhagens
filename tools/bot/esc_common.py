import json,subprocess,math,os
HERE=os.path.dirname(os.path.abspath(__file__))
S={"N":["druida","domadora","elfa","cogumelos","ent"],"L":["cleriga","novica","cacadora","paladino","arcanjo"],"S":["ladino","mercador","necro","corvos","lanterna","sombra"],"R":["xama","gnoma","monge","grifo","tempestade","runas"],"G":["crio","yeti","lanceira","bardo","rainha","sentinela"],"F":["piro","alquimista","anao","brasa","dragonesa"]}
ALL=sum(S.values(),[])
NLSR=S["N"]+S["L"]+S["S"]+S["R"]
# perfis (PREMISSA): deck automático "Mais forte"
PROF={"ini":dict(owned=NLSR,lv=4,plvl=9,gods=False),     # recém-liberado (Reino 3)
      "ref":dict(owned=ALL,lv=7,plvl=18,gods=True),      # referência da calibração (fim da campanha)
      "vet":dict(owned=ALL,lv=10,plvl=30,gods=True)}     # veterano
WAVES={1:10,2:10,3:10,4:10,5:10,6:12,7:12,8:12,9:12,10:12,11:14,12:14,13:14,14:14,15:14}
BAND=lambda lg:(lg-1)//3            # 0 Ferro .. 4 Astral
THEME_R=lambda lg:BAND(lg)+1        # composição/tema: Ferro=R2 .. Astral=R6
AFFS=lambda lg:[[],[0],[0,1],[0,1,2],[0,1,2,3]][BAND(lg)]  # Ferro nada; Bronze Couraça; Prata +Fúria; Ouro +Pressa; Astral +Céu negro
TARGET={1:.75,2:.71,3:.67,4:.63,5:.59,6:.55,7:.50,8:.46,9:.42,10:.38,11:.35,12:.32,13:.30,14:.27,15:.25}
def job(lg,mult,prof,n,seed0=7000):
  p=PROF[prof];return {"id":f"L{lg}_{prof}_{mult:.3f}","r":THEME_R(lg),"s":5,"n":n,"lv":p["lv"],"plvl":p["plvl"],"gods":p["gods"],"owned":p["owned"],"deck":"auto","keep":12,"seed0":seed0,
    "esc":{"mult":mult,"waves":WAVES[lg],"aff":AFFS(lg)}}
def run(jobs,tag):
  f=os.path.join(HERE,f"_{tag}.json");json.dump({"jobs":jobs},open(f,"w"))
  return json.loads(subprocess.run(["python3",os.path.join(HERE,"par.py"),f],capture_output=True,text=True).stdout)
