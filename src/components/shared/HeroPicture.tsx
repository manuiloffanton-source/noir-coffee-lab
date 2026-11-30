"use client";

import { assetPath } from "@/lib/assetPath";

interface HeroPictureProps {
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}

/**
 * Единое утверждённое LCP-изображение первого экрана NOIR COFFEE Edition 02.
 * Используется во всех пяти концепциях для гарантированной визуальной идентичности на scrollY = 0.
 */
export function HeroPicture({
  className = "block h-full w-full",
  imgClassName = "noir-photo-reveal h-full w-full object-cover object-center",
  priority = true,
}: HeroPictureProps) {
  return (
    <>
      {priority && (
        <>
          <link
            rel="preload"
            as="image"
            type="image/avif"
            media="(min-width: 1024px)"
            imageSrcSet={`${assetPath("/images/hero-cappuccino-desktop-1024.avif")} 1024w, ${assetPath("/images/hero-cappuccino-desktop-1680.avif")} 1680w`}
            imageSizes="100vw"
            fetchPriority="high"
          />
          <link
            rel="preload"
            as="image"
            type="image/avif"
            media="(max-width: 1023px)"
            imageSrcSet={`${assetPath("/images/hero-cappuccino-mobile-640.avif")} 640w, ${assetPath("/images/hero-cappuccino-mobile-1080.avif")} 1080w`}
            imageSizes="100vw"
            fetchPriority="high"
          />
        </>
      )}
      <picture className={className}>
      {/* Desktop AVIF + WebP с адаптивными srcset/sizes */}
      <source
        media="(min-width: 1024px)"
        type="image/avif"
        srcSet={`${assetPath("/images/hero-cappuccino-desktop-1024.avif")} 1024w, ${assetPath("/images/hero-cappuccino-desktop-1680.avif")} 1680w`}
        sizes="100vw"
      />
      <source
        media="(min-width: 1024px)"
        type="image/webp"
        srcSet={`${assetPath("/images/hero-cappuccino-desktop-1024.webp")} 1024w, ${assetPath("/images/hero-cappuccino-desktop.webp")} 1680w`}
        sizes="100vw"
      />
      {/* Mobile & Tablet AVIF + WebP с облегчёнными ресурсами */}
      <source
        type="image/avif"
        srcSet={`${assetPath("/images/hero-cappuccino-mobile-640.avif")} 640w, ${assetPath("/images/hero-cappuccino-mobile-1080.avif")} 1080w`}
        sizes="100vw"
      />
      <img
        src={assetPath("/images/hero-cappuccino-mobile.webp")}
        srcSet={`${assetPath("/images/hero-cappuccino-mobile-640.webp")} 640w, ${assetPath("/images/hero-cappuccino-mobile.webp")} 1200w`}
        sizes="100vw"
        width={1080}
        height={1860}
        alt="Капучино с выразительным латте-артом в керамической чашке на блюдце в направленном солнечном свете с естественными тенями"
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className={imgClassName}
      />
    </picture>
    </>
  );
}
