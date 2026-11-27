import { toBlob } from 'html-to-image';

const DEFAULT_CAPTURE_SELECTOR = '[data-share-capture]';

export async function shareScreenshot(options?: {
  selector?: string;
  filename?: string;
  title?: string;
}) {
  const selector = options?.selector ?? DEFAULT_CAPTURE_SELECTOR;
  const target = document.querySelector<HTMLElement>(selector);

  if (!target) {
    throw new Error('Could not find the screen to share.');
  }

  const blob = await toBlob(target, {
    cacheBust: true,
    pixelRatio: 2,
    backgroundColor: '#FFF6E5',
  });

  if (!blob) {
    throw new Error('Could not create the screenshot.');
  }

  const filename = options?.filename ?? 'no-lies-room.png';
  const file = new File([blob], filename, { type: 'image/png' });

  if (
    typeof navigator.share === 'function' &&
    (!navigator.canShare || navigator.canShare({ files: [file] }))
  ) {
    try {
      await navigator.share({
        files: [file],
        title: options?.title ?? 'No Lies!',
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      throw error;
    }
    return;
  }

  const url = URL.createObjectURL(blob);
  const downloadLink = document.createElement('a');
  downloadLink.href = url;
  downloadLink.download = filename;
  document.body.appendChild(downloadLink);
  downloadLink.click();
  downloadLink.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);

  throw new Error('Screenshot downloaded. Open WhatsApp and add it to your Status.');
}
