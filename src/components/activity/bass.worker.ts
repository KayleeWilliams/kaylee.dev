import { renderBass } from "@/lib/activity/bass";

self.onmessage = ({ data }: MessageEvent<number[]>) => {
  const audio = renderBass(data);
  self.postMessage(audio, {
    transfer: [audio.left.buffer, audio.right.buffer],
  });
};
