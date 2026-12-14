import { useEffect, useRef, useState, type ReactNode } from "react";
import type { PDFDocumentLoadingTask, PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

interface PdfAnswerSheetProps {
  file: File;
  initialPage: number;
  renderHighlights: (page: number) => ReactNode;
}

export function PdfAnswerSheet({ file, initialPage, renderHighlights }: PdfAnswerSheetProps) {
  const [document, setDocument] = useState<PDFDocumentProxy | null>(null);
  const [failed, setFailed] = useState(false);
  const [requestedPage, setRequestedPage] = useState(initialPage);

  useEffect(() => {
    let active = true;
    let loading: PDFDocumentLoadingTask | undefined;

    const load = async () => {
      try {
        const [pdfjs, data] = await Promise.all([import("pdfjs-dist"), file.arrayBuffer()]);
        if (!active) return;

        pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
        loading = pdfjs.getDocument({ data });
        const pdf = await loading.promise;
        if (active) setDocument(pdf);
      } catch {
        if (active) setFailed(true);
      }
    };

    void load();
    return () => {
      active = false;
      void loading?.destroy().catch(() => undefined);
    };
  }, [file]);

  if (failed) return <p role="alert" className="p-4">Could not open the answer PDF.</p>;
  if (!document) return <p role="status" className="p-4">Opening answer PDF…</p>;

  const page = Math.min(Math.max(1, requestedPage), document.numPages);
  const buttonClass = "rounded-md border px-3 py-1 disabled:opacity-50";
  return (
    <>
      <div className="flex items-center justify-between gap-2 border-b p-3 text-sm">
        <button type="button" className={buttonClass} disabled={page === 1} onClick={() => setRequestedPage(page - 1)}>
          Previous
        </button>
        <span aria-live="polite">Page {page} of {document.numPages}</span>
        <button type="button" className={buttonClass} disabled={page === document.numPages} onClick={() => setRequestedPage(page + 1)}>
          Next
        </button>
      </div>
      <div className="max-h-[70vh] overflow-auto">
        <PdfPage key={page} document={document} page={page}>
          {renderHighlights(page)}
        </PdfPage>
      </div>
    </>
  );
}

function PdfPage({ document, page, children }: {
  document: PDFDocumentProxy;
  page: number;
  children: ReactNode;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<"pending" | "ready" | "error">("pending");

  useEffect(() => {
    let active = true;
    let render: RenderTask | undefined;

    const draw = async () => {
      try {
        const pdfPage = await document.getPage(page);
        const canvas = canvasRef.current;
        if (!active || !canvas) return;

        const base = pdfPage.getViewport({ scale: 1 });
        const viewport = pdfPage.getViewport({ scale: 1600 / Math.max(base.width, base.height) });
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        render = pdfPage.render({ canvas, viewport });
        await render.promise;
        if (active) setStatus("ready");
      } catch {
        if (active) setStatus("error");
      }
    };

    void draw();
    return () => {
      active = false;
      render?.cancel();
    };
  }, [document, page]);

  return (
    <div className="relative bg-white">
      <canvas ref={canvasRef} aria-label={`Answer sheet page ${page}`} className={status === "ready" ? "block w-full" : "hidden"} />
      {status === "pending" && <p role="status" className="p-4">Rendering page…</p>}
      {status === "error" && <p role="alert" className="p-4">Could not render page {page}.</p>}
      {status === "ready" && children}
    </div>
  );
}
