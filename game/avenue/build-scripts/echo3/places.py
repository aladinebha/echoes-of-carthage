import sys,json
sys.path.insert(0,'/root/r32scripts/echo3');import ground as g
json.dump({'trees':g.trees(),'side':g.side_trees()},open('/home/user/meshy-work/g4/places.json','w'));print(len(g.trees()),len(g.side_trees()))
