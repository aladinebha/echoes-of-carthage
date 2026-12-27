# texs.sh "<name> <aspect>"...: pictures for walls and grounds, up to seven at a time
cd /home/user/meshy-work; for n in "$@"; do bash av/ref.sh $n & sleep 1.5; done; wait
