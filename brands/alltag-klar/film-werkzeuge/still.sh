# still.sh <film> : bundle, then one frame per spoken line at small size
set -e; n=$1; cd /home/user/agent-video-toolkit/projects/$n-2027/remotion
npx tsc --noEmit -p . 2>&1 | grep src/ | head -5 || true
npx remotion bundle src/index.ts --out-dir=/tmp/claude-0/s/057311950301/scratchpad/bau/b_$n --log=error </dev/null

