ffmpeg -i beni_surprised_in.mp4 \  
 -vf "colorkey=0x000000:similarity=0.15:blend=0.1,despill=type=green:mix=0:expand=0" \
 -c:v libvpx-vp9 \
 -pix_fmt yuva420p \
 -b:v 2M \
 -crf 30 \
 -auto-alt-ref 0 \
 output.webm

ffmpeg -i output.mp4 -vf "trim=start_frame=1,setpts=PTS-STARTPTS" output.mp4

ffmpeg -i output.mp4 -vf "tpad=stop_mode=clone:stop_duration=5" -t 5 output2.mp4

ffmpeg -i beni_waiting.mp4 -filter_complex "[0:v]split[body][tail];[tail]trim=duration=1,setpts=PTS-STARTPTS[tail];[body]trim=duration=1[head];[tail][head]blend=all_expr='A*(1-T/1)+B*(T/1)'[blend];[0:v][blend]overlay=enable='gte(t,dur-1)'" output.mp4

ffmpeg -i beni_waiting.mp4 -loop 1 -t 0.1 -i first_frame.png -filter_complex "[0:v][1:v]concat=n=2:v=1[concat];[concat]minterpolate=fps=30:mi_mode=mci[out]" -map "[out]" output.mp4

ffmpeg -i input.mp4 -vf "format=gray" output.mp4

ffmpeg -i happy/beni_happy_mid.mp4 -vf "eq=brightness=0.1:contrast=1.2:saturation=1.5" output.mp4
