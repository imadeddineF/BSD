import { matchPrint, prepareTrace, type GrayImage } from "../lib/fingerprint";

export type WorkerRequest = { trace: GrayImage; prints: { index: number; image: GrayImage }[] };

self.onmessage = ({ data }: MessageEvent<WorkerRequest>) => {
  const templates = prepareTrace(data.trace);
  for (const { index, image } of data.prints) {
    self.postMessage({ index, match: matchPrint(templates, image) });
  }
};
