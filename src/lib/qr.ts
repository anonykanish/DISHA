import QRCode from 'qrcode';

export interface QRData {
  code: string;
  label: string;
  type: 'checkpoint' | 'visit' | 'guest';
}

export async function generateQrDataUrl(data: QRData | string): Promise<string> {
  const text = typeof data === 'string' ? data : JSON.stringify(data);
  return QRCode.toDataURL(text, {
    margin: 1,
    width: 512,
    errorCorrectionLevel: 'M',
    color: { dark: '#176B5B', light: '#FFFFFF' },
  });
}

export function checkpointUrl(code: string): string {
  return `${typeof window !== 'undefined' ? window.location.origin : ''}/checkpoint?code=${encodeURIComponent(code)}`;
}
