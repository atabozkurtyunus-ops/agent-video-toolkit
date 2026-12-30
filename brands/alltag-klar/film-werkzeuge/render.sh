# render.sh <film> <version>: full film, loudness to -14 LUFS, small copy to watch
set -e; n=$1; v=$2; cd /home/user/agent-video-toolkit/projects/$n-2027/remotion
npx remotion render /tmp/claude-0/s/057311950301/scratchpad/bau/b_$n Film out/$n-roh-$v.mp4 --concurrency=4 --crf=17 --log=error </dev/null
cd out; ffmpeg -nostdin -y -v error -i $n-roh-$v.mp4 -filter_complex "[0:a]volume=6dB,alimiter=limit=0.7:attack=2:release=50:level=disabled,loudnorm=I=-14:TP=-2:LRA=11,aresample=48000,alimiter=limit=0.7:attack=1:release=40:level=disabled[s]" -map 0:v -map "[s]" -c:v copy -c:a aac -b:a 192k -movflags +faststart $n-film-$v.mp4
ffmpeg -nostdin -y -v error -i $n-film-$v.mp4 -vf scale=1280:-2 -c:v libx264 -preset veryfast -crf 25 -c:a aac -b:a 128k -movflags +faststart $n-film-$v-izle.mp4; echo fertig $n $v
