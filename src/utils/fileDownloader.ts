/**
 * Universal File Download & "Save As" Helper.
 * Supports pywebview desktop API, backend native Save As Dialog, and browser file pickers.
 */

import { getAuthHeaders } from '../services/omrApi';

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result as string;
      const base64 = dataUrl.split(',')[1] || '';
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function downloadExportFile(url: string, defaultFilename: string): Promise<boolean> {
  try {
    const fileType = defaultFilename.endsWith('.xlsx') ? 'excel' : 'csv';

    // 1. Try Pywebview Desktop API (Native Windows SaveFileDialog)
    if ((window as any).pywebview?.api?.save_file_dialog) {
      try {
        const res = await fetch(url, { headers: { ...getAuthHeaders() } });
        if (!res.ok) throw new Error(`HTTP error ${res.status}`);
        const blob = await res.blob();
        const base64 = await blobToBase64(blob);

        const dialogRes = await (window as any).pywebview.api.save_file_dialog(defaultFilename, base64);
        if (dialogRes.cancelled) {
          return false;
        }
        if (dialogRes.success && dialogRes.saved_path) {
          alert(`✓ फ़ाइल सफलतापूर्वक सेव कर दी गई है!\n\nस्थान (Location):\n${dialogRes.saved_path}`);
          return true;
        }
      } catch (pwErr) {
        console.warn('Pywebview save dialog error, trying backend dialog...', pwErr);
      }
    }

    // 2. Try Backend Native Save-As Dialog Endpoint
    try {
      const backendRes = await fetch('/api/export/save-dialog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({ type: fileType })
      });
      if (backendRes.ok) {
        const data = await backendRes.json();
        if (data.cancelled) {
          return false;
        }
        if (data.success && data.saved_path) {
          alert(`✓ फ़ाइल सफलतापूर्वक सेव कर दी गई है!\n\nस्थान (Location):\n${data.saved_path}`);
          return true;
        }
      }
    } catch (backendErr) {
      console.warn('Backend save-dialog not reachable, trying browser save picker...', backendErr);
    }

    // 3. Browser Native SaveFilePicker (Chrome/Edge/WebView2)
    const res = await fetch(url, { headers: { ...getAuthHeaders() } });
    if (!res.ok) throw new Error(`Server returned HTTP ${res.status}`);
    const blob = await res.blob();
    const extension = defaultFilename.split('.').pop()?.toLowerCase() || '';

    if (typeof (window as any).showSaveFilePicker === 'function') {
      try {
        let mimeType = 'application/octet-stream';
        let desc = 'File';
        if (extension === 'xlsx') {
          mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
          desc = 'Microsoft Excel Worksheet (*.xlsx)';
        } else if (extension === 'csv') {
          mimeType = 'text/csv';
          desc = 'CSV (Comma delimited) (*.csv)';
        }

        const handle = await (window as any).showSaveFilePicker({
          suggestedName: defaultFilename,
          types: [{
            description: desc,
            accept: { [mimeType]: ['.' + extension] }
          }]
        });

        const writableStream = await handle.createWritable();
        await writableStream.write(blob);
        await writableStream.close();
        alert(`✓ फ़ाइल सफलतापूर्वक चुनी गई लोकेशन पर सेव हो गई है!`);
        return true;
      } catch (pickerErr: any) {
        if (pickerErr.name === 'AbortError') return false;
      }
    }

    // 4. Standard Browser Blob Fallback
    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = defaultFilename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();

    setTimeout(() => {
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    }, 400);

    alert(`✓ फ़ाइल डाउनलोड फोल्डर में सेव कर दी गई है:\n${defaultFilename}`);
    return true;
  } catch (err: any) {
    console.error('Download error:', err);
    alert(`त्रुटि: फ़ाइल डाउनलोड नहीं हो सकी (${err.message || 'Unknown error'})`);
    return false;
  }
}
