# Divide os jobs em K processos (node bot.js) e junta os resultados. Uso: python3 par.py jobs.json
import json,subprocess,sys,os
HERE=os.path.dirname(os.path.abspath(__file__))
jobs=json.load(open(sys.argv[1]))['jobs'];K=int(os.environ.get('K','4'))
parts=[jobs[i::K] for i in range(K)];procs=[]
for i,p in enumerate(parts):
  f=os.path.join(HERE,f'_p{i}.json');json.dump({'jobs':p},open(f,'w'))
  procs.append(subprocess.Popen(['node',os.path.join(HERE,'bot.js'),f],stdout=subprocess.PIPE))
out=[]
for pr in procs: out+=json.loads(pr.communicate()[0])['out']
order={j['id']:i for i,j in enumerate(jobs)};out.sort(key=lambda o:order[o['id']])
json.dump(out,sys.stdout)
