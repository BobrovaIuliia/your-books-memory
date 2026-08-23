import { useState } from 'react';

type BaseProps = {
  coverUrl?: string | null;
  sourceImageUrl?: string | null;
  alt: string;
  priority?: boolean;
  className?: string;
};

// `sizes` is a no-op with a plain <img> (no responsive srcset generation the
// way next/image does it) — kept in the prop shape for parity with the
// original API so callers didn't need to change, but it's unused here.
type FillProps = BaseProps & { fill: true; sizes?: string; width?: never; height?: never };
type SizedProps = BaseProps & { fill?: false; width: number; height: number; sizes?: string };

type CoverImageProps = FillProps | SizedProps;

// Единственное место, где решается, откуда брать обложку: COALESCE(cover_url, source_image_url)
// (docs/SPEC.md, раздел 8). Все остальные компоненты используют только этот компонент.
//
// Ported from src/components/CoverImage.tsx: next/image replaced with a plain
// <img>. next/image's `fill` mode (absolutely-positioned, fills nearest
// `relative` ancestor) is reproduced with `absolute inset-0 h-full w-full`;
// `priority` maps to eager loading + high fetch priority instead of preload
// hints. cdn.shopify.com covers were the only next.config.ts remotePattern —
// no allowlisting is needed here since <img src> isn't restricted like
// next/image is.
export function CoverImage(props: CoverImageProps) {
  const { coverUrl, sourceImageUrl, alt, priority, className } = props;
  const src = coverUrl ?? sourceImageUrl;
  const [failed, setFailed] = useState(!src);

  if (failed || !src) {
    return (
      <div
        className={`flex items-center justify-center bg-zinc-100 px-2 text-center text-xs text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500 ${
          props.fill ? 'absolute inset-0 h-full w-full' : ''
        } ${className ?? ''}`}
        style={props.fill ? undefined : { width: props.width, height: props.height }}
      >
        Нет обложки
      </div>
    );
  }

  const fillClassName = props.fill ? 'absolute inset-0 h-full w-full' : '';

  return (
    <img
      src={src}
      alt={alt}
      width={props.fill ? undefined : props.width}
      height={props.fill ? undefined : props.height}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      onError={() => setFailed(true)}
      className={`${fillClassName} ${className ?? ''}`.trim()}
    />
  );
}
