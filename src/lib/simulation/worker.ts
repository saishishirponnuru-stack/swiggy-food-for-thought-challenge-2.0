import { compare, type Inputs } from './engine.ts';
self.onmessage = (event: MessageEvent<{ input: Inputs; runs: number }>) => {
  const { input, runs } = event.data;
  const batches = Array.from({ length: Math.max(1, Math.min(100, runs)) }, (_, i) =>
    compare({ ...input, seed: input.seed + i }),
  );
  self.postMessage({ results: batches[0], batches, input });
};
