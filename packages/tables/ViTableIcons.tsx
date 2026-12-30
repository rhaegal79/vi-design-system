import cursorIconsData from '../../src/icons/data/cursor-icons.json';
import fileTypesData from '../../src/icons/data/file-types.json';
import uiIconsData from '../../src/icons/data/icons.json';
import paymentIconsData from '../../src/icons/data/payment-icons.json';

interface OtherAsset {
  id: string;
  variants: Record<string, string>;
}

interface UiIconAsset {
  id: string;
  name: string;
  svgInner: string;
}

const fileTypeMap = new Map<string, OtherAsset>(
  (fileTypesData as OtherAsset[]).map((item) => [item.id, item])
);

const paymentMap = new Map<string, OtherAsset>(
  (paymentIconsData as OtherAsset[]).map((item) => [item.id, item])
);

const cursorMap = new Map<string, OtherAsset>(
  (cursorIconsData as OtherAsset[]).map((item) => [item.id, item])
);

const resizeEwSvg = cursorMap.get('cursors/resize-ew')?.variants?.Filled;
export const VI_RESIZE_EW_CURSOR = resizeEwSvg
  ? `url("data:image/svg+xml,${encodeURIComponent(resizeEwSvg)}") 16 16, ew-resize`
  : 'ew-resize';

const uiIconList = (Array.isArray(uiIconsData) ? uiIconsData : (uiIconsData as { icons?: UiIconAsset[] }).icons ?? []) as UiIconAsset[];
const uiIconByName = new Map<string, UiIconAsset>(
  uiIconList.map((item) => [item.name, item])
);

export type ViLibraryFileExt =
  | 'pdf'
  | 'csv'
  | 'fig'
  | 'doc'
  | 'png'
  | 'xlsx'
  | 'zip'
  | 'ts'
  | 'json'
  | 'svg'
  | 'mp4';
export type ViLibraryPaymentBrand =
  | 'visa'
  | 'mastercard'
  | 'apple-pay'
  | 'google-pay'
  | 'stripe'
  | 'paypal'
  | 'wise'
  | 'revolut'
  | 'american-express'
  | 'tether';

export function ViLibraryUiIcon({
  name,
  size = 14,
  strokeWidth = 1.75,
  className = ''
}: {
  name: string;
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  const asset = uiIconByName.get(name);
  if (!asset) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className || undefined}
      dangerouslySetInnerHTML={{ __html: asset.svgInner }}
    />
  );
}

export function ViLibraryFileIcon({
  ext,
  size = 32,
  variant = 'Solid'
}: {
  ext: ViLibraryFileExt;
  size?: number;
  variant?: 'Solid' | 'Subtle' | 'Mono';
}) {
  const asset = fileTypeMap.get(`file-types/${ext}`) ?? fileTypeMap.get('file-types/document');
  const svg = asset?.variants?.[variant] ?? asset?.variants?.Solid;
  if (!svg) return null;
  return (
    <span
      className="vi-lib-svg vi-lib-file"
      style={{ width: size, height: size }}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

export function ViLibraryPaymentIcon({
  brand,
  width = 38,
  height = 26,
  variant = 'Light'
}: {
  brand: ViLibraryPaymentBrand;
  width?: number;
  height?: number;
  variant?: 'Light' | 'Brand';
}) {
  const asset = paymentMap.get(`payments/${brand}`) ?? paymentMap.get('payments/visa');
  const svg = asset?.variants?.[variant] ?? asset?.variants?.Light;
  if (!svg) return null;
  return (
    <span
      className="vi-lib-svg vi-lib-payment"
      style={{ width, height }}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
