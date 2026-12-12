import { useState } from 'react';
import { Download } from 'lucide-react';
import { buildPrintModel } from '../utils/printModel';
import type { GradeState } from '../types/grade';
import { ask } from '../utils/ask';

export function DownloadReport({ state }: { state: GradeState }) {
  const [busy,setBusy] = useState(false);
  const model = buildPrintModel(state);
  async function download() {
    setBusy(true);
    try {
      const { createReport } = await import('../utils/pdfReport');
      const bytes = await createReport(model);
      const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], {type:'application/pdf'}));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'GradeForge-' + model.generatedDate + '.pdf';
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url),60000);
    } catch {
      await ask('PDF could not be created', 'Your grades are still here. Try again or use the printable summary.');
    } finally {
      setBusy(false);
    }
  }
  return <button type="button" className="download-report" disabled={busy || model.empty} onClick={download}>
    <Download size={18}/>{busy ? 'Preparing PDF…' : 'Download PDF'}
  </button>;
}
