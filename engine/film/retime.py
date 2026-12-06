import json
L=json.load(open('lines.json')); G=json.load(open('voice_times.json'))
per=[2,1,1,1,1,1,1,1,1,2,1,1,2,2,2,1]; assert sum(per)==len(G),(sum(per),len(G))
rows=[];k=0
for (sc,ro,_),n in zip(L,per):
    rows.append([sc,ro,round(G[k][0]+.3,3),round(G[k+n-1][1]+.3,3)]); k+=n
open('data.js','w').write('export const LINES='+json.dumps(rows,ensure_ascii=False)+';\n')
print([round(x[0]+.3,2) for x in G]); print(rows[-1])
