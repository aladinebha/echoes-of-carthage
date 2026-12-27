cd /home/user/meshy-work; n=$1; P=$(cat av/$n-project.txt)
PF=av/$n-project.txt WAIT=500 bash step2.sh av/$n-light remesh --input-task-id $(cat av/$n-model.id) --target-formats glb --data "{\"target_polycount\":$2,\"topology\":\"triangle\"}" || exit 1
bash m.sh download --task-json "$P/task_$(cat av/$n-light.id).json" --kind model --output-dir "$P/light" --project "$P" --stage light --workspace ./out > av/$n-light-dl.json 2>&1; ls $P/light
