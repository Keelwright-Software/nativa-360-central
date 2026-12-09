"use client";

import Image from "next/image";
import { useState } from "react";
import { formatPrice } from "@/shared/lib/format-price";
import type { CatalogProduct } from "../catalog-api";

/** HU-02: product card with image, name, price and availability. */
export function ProductCard({ product }: { product: CatalogProduct }) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = product.image_url !== null && !imageFailed;

  return (
    <article className="grid content-start gap-1.5">
      <div className="bg-mist relative mb-2 aspect-square overflow-hidden">
        {showImage ? (
          <Image
            src={product.image_url ?? ""}
            alt={product.name}
            fill
            unoptimized
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className={`object-cover ${product.in_stock ? "" : "opacity-50"}`}
            onError={() => setImageFailed(true)}
          />
        ) : (
          // ui-spec: without an image (or if it fails) a generic image with the name of the store,
          // light so a page without photos does not turn into a wall of blue.
          <span
            aria-hidden="true"
            className={`text-primary font-display grid h-full w-full place-items-center text-2xl font-extrabold tracking-tight ${
              product.in_stock ? "" : "opacity-50"
            }`}
          >
            Nativa 360
          </span>
        )}
      </div>
      <h2 className="font-display text-card text-primary font-bold">{product.name}</h2>
      <p className="text-card font-semibold tabular-nums">{formatPrice(product.price)}</p>
      <p className={`font-medium ${product.in_stock ? "text-success" : "text-error"}`}>
        {product.in_stock ? "Disponible" : "Agotado"}
      </p>
    </article>
  );
}
