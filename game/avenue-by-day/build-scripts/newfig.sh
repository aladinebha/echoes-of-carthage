#!/bin/bash
# newfig.sh <name> <triangles> <height m> <move=action …>: a passer-by from a sentence in av/p-<name>.txt to a figure that moves
cd /home/user/meshy-work; N=$1; T=$2; H=$3; shift 3; export PF=av/$N-project.txt WAIT=900
[ -f av/$N-ref.id ] && { echo "$N was begun already"; exit 1; }
bash m.sh text-to-image create --ai-model nano-banana-pro --aspect-ratio 3:4 --prompt "$(cat av/p-$N.txt)" --async > av/$N-ref.create.json 2> av/$N-ref.create.err || { head -3 av/$N-ref.create.err; exit 1; }
ID=$(python3 -I -c "import json;print(json.load(open('av/$N-ref.create.json'))['result']['task_id'])"); echo $ID > av/$N-ref.id
bash m.sh project init --root ./out --name av-$N --task-id $ID --task-type text-to-image --workspace ./out > av/$N-init.json 2>&1
python3 -I -c "import json;print(json.load(open('av/$N-init.json'))['result']['project_dir'])" > av/$N-project.txt
bash m.sh text-to-image wait $ID --timeout 300 --project "$(cat av/$N-project.txt)" --stage reference --workspace ./out > av/$N-ref.wait.json 2>&1
bash step2.sh av/$N-model image-to-3d --input-task-id $ID --should-texture true --enable-pbr true --texture-resolution 2k --data "{\"should_remesh\":true,\"target_polycount\":$T,\"topology\":\"triangle\"}" || exit 1
sleep 4
bash step2.sh av/$N-rig rigging --input-task-id $(cat av/$N-model.id) --height-meters $H || exit 1
for m in "$@"; do bash step2.sh av/$N-${m%%=*} animate --rig-task-id $(cat av/$N-rig.id) --action-id ${m##*=}; sleep 2; done
echo "$N finished"
