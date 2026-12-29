import type { WorkerRequest } from "../workers/fingerprint-worker";
import type { GrayImage, Match } from "./fingerprint";

const MAX_WORKERS = 4;

type Callbacks = { onMatch: (index: number, match: Match) => void; onError: () => void };

// le calcul se fait hors de la page, pour qu'elle reste fluide
export function comparePrints(trace: GrayImage, images: GrayImage[], callbacks: Callbacks) {
  const prints = images.map((image, index) => ({ index, image }));
  const count = Math.min(MAX_WORKERS, navigator.hardwareConcurrency || 1, prints.length);

  const workers = Array.from({ length: count }, (_, id) => {
    const worker = new Worker(new URL("../workers/fingerprint-worker.ts", import.meta.url), {
      type: "module",
    });
    const share = prints.filter(({ index }) => index % count === id);
    let remaining = share.length;
    worker.onmessage = ({ data }: MessageEvent<{ index: number; match: Match }>) => {
      callbacks.onMatch(data.index, data.match);
      if (--remaining === 0) worker.terminate();
    };
    worker.onerror = callbacks.onError;
    worker.postMessage({ trace, prints: share } satisfies WorkerRequest);
    return worker;
  });

  return () => workers.forEach((worker) => worker.terminate());
}
