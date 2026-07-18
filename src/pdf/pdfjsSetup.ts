import * as pdfjs from 'pdfjs-dist';

// Spawning pdf.js's module worker hangs silently in production builds (the
// worker script loads but the handshake never completes), so we run the parser
// on the main thread instead: when `globalThis.pdfjsWorker.WorkerMessageHandler`
// exists, pdf.js never creates a Worker. Resume-sized PDFs parse in a few ms,
// and the 1.2MB handler ships as a lazy-loaded chunk.
let ready: Promise<void> | undefined;

export function ensurePdfjs(): Promise<void> {
  ready ??= import('pdfjs-dist/build/pdf.worker.min.mjs').then((worker) => {
    (globalThis as Record<string, unknown>).pdfjsWorker = worker;
  });
  return ready;
}

export { pdfjs };
