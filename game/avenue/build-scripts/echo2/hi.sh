cd /home/user/meshy-work; n=$1; P=$(cat av/$n-project.txt)
PF=av/$n-project.txt WAIT=900 bash step2.sh av/$n-hi image-to-3d --input-task-id $(cat av/$n-ref.id) --should-texture true --enable-pbr true --texture-resolution 4k --data "{\"should_remesh\":true,\"target_polycount\":$2,\"topology\":\"triangle\"}" || exit 1
bash m.sh download --task-json "$P/task_$(cat av/$n-hi.id).json" --kind model --output-dir "$P/hi" --project "$P" --stage hi --workspace ./out > av/$n-hi-dl.json 2>&1; ls $P/hi
