"use client";

import { ExternalLink, Star, Truck } from "lucide-react";
import { type Product } from "@/app/chat/actions";
import Image from "next/image";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  // Parse price to number for display
  const priceNum = parseFloat(product.price.replace(/[^0-9.]/g, ''));
  const formattedPrice = `$${priceNum.toFixed(2)}`;

  return (
    <div className="shrink-0 w-64 h-[420px] flex flex-col bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden hover:shadow-lg transition-shadow duration-200">
      {/* Product Image */}
      <div className="relative w-full h-40 bg-gray-100 dark:bg-slate-700 shrink-0">
        <Image
          src={product.image}
          alt={product.title}
          fill
          className="object-cover"
          sizes="256px"
          unoptimized
        />
        {/* Sale badge (if available) */}
        {product.tag && (
          <div className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded shadow-lg">
            {product.tag}
          </div>
        )}
        {/* Score badge (if available) */}
        {product.score && product.score > 0 && (
          <div className="absolute top-2 right-2 bg-cyan-500 text-white text-xs font-semibold px-2 py-1 rounded-full">
            {Math.round(product.score * 10)}% match
          </div>
        )}
      </div>

      {/* Product Details - grow pushes button to bottom */}
      <div className="p-3 flex flex-col grow">
        {/* Title */}
        <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 line-clamp-2 mb-2 leading-tight">
          {product.title}
        </h3>

        {/* Price & Merchant */}
        <div className="flex items-baseline justify-between mb-2 gap-2">
          <div className="flex items-baseline gap-2 shrink-0">
            <span className="text-lg font-bold text-gray-900 dark:text-gray-100">
              {formattedPrice}
            </span>
            {product.old_price && (
              <span className="text-sm text-gray-400 dark:text-gray-500 line-through">
                {product.old_price}
              </span>
            )}
          </div>
          <span className="text-xs text-gray-500 dark:text-gray-400 truncate">
            {product.merchant}
          </span>
        </div>

        {/* Rating & Reviews */}
        {product.rating && (
          <div className="flex items-center gap-1 mb-2">
            <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
              {product.rating.toFixed(1)}
            </span>
            {product.reviews && (
              <span className="text-xs text-gray-500 dark:text-gray-400">
                ({product.reviews.toLocaleString()})
              </span>
            )}
          </div>
        )}

        {/* Shipping */}
        {product.shipping && (
          <div className="flex items-center gap-1 mb-2 text-xs text-gray-600 dark:text-gray-400">
            <Truck className="w-3.5 h-3.5" />
            <span className="line-clamp-1">{product.shipping}</span>
          </div>
        )}

        {/* Spacer to push button to bottom */}
        <div className="grow" />

        {/* View Product Button */}
        <a
          href={product.link || '#'}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            // Ensure link works
            if (!product.link || product.link === '#') {
              e.preventDefault();
              console.error('Product link unavailable for:', product.title);
              alert('Product link unavailable. This product may no longer be available.');
            }
          }}
          className={`flex items-center justify-center gap-1.5 w-full py-2 px-3 text-sm font-medium rounded-lg transition-all duration-200 mt-2 ${
            !product.link || product.link === '#'
              ? 'bg-gray-300 dark:bg-gray-600 text-gray-600 dark:text-gray-400 cursor-not-allowed'
              : 'bg-linear-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600'
          }`}
        >
          View Product
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
