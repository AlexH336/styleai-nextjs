"use client";

import { useState } from "react";
import { ExternalLink, Star, Truck, ThumbsUp, ThumbsDown } from "lucide-react";
import { motion } from "motion/react";
import { type Product, logProductInteraction } from "@/app/chat/actions";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  conversationId?: string;
  userId: string;
  hasInteractions: boolean;
  rank: number;
}

export default function ProductCard({ product, conversationId, userId, rank }: ProductCardProps) {
  const [interaction, setInteraction] = useState<'like' | 'dislike' | null>(null);

  const priceNum = parseFloat(product.price.replace(/[^0-9.]/g, ''));
  const formattedPrice = `$${priceNum.toFixed(2)}`;

  const logInteraction = (type: 'like' | 'dislike' | 'click') => {
    if (!product.title_embedding) return;
    logProductInteraction(
      {
        product_id: product.product_id,
        interaction_type: type,
        product_embedding: product.title_embedding,
        conversation_id: conversationId ?? '',
        created_at: new Date().toISOString(),
      },
      userId
    ).catch(err => console.error('[ProductCard] Failed to log interaction:', err));
  };

  const handleLike = () => {
    const next = interaction === 'like' ? null : 'like';
    setInteraction(next);
    if (next === 'like') logInteraction('like');
  };

  const handleDislike = () => {
    const next = interaction === 'dislike' ? null : 'dislike';
    setInteraction(next);
    if (next === 'dislike') logInteraction('dislike');
  };

  const handleViewProduct = () => {
    logInteraction('click');
  };

  return (
    <div className="shrink-0 w-64 h-[420px] flex flex-col bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden hover:shadow-lg transition-shadow duration-200">
      {/* Product Image */}
      <div className="relative w-full h-40 bg-gray-100 dark:bg-slate-700 shrink-0">
        {product.image ? (
          <Image
            src={product.image}
            alt={product.title}
            fill
            className="object-cover"
            sizes="256px"
            unoptimized
            loading="eager"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 dark:text-slate-500">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
        {product.tag && (
          <div className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded shadow-lg">
            {product.tag}
          </div>
        )}
        <div className="absolute top-2 right-2 bg-cyan-500 text-white text-xs font-bold px-2 py-1 rounded-full leading-none">
          #{rank}
        </div>
      </div>

      {/* Product Details */}
      <div className="p-3 flex flex-col grow">
        <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 line-clamp-2 mb-2 leading-tight">
          {product.title}
        </h3>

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

        {product.shipping && (
          <div className="flex items-center gap-1 mb-2 text-xs text-gray-600 dark:text-gray-400">
            <Truck className="w-3.5 h-3.5" />
            <span className="line-clamp-1">{product.shipping}</span>
          </div>
        )}

        <div className="grow" />

        {/* Actions row: like/dislike + view product */}
        <div className="flex items-center gap-2 mt-2">
          {/* Like */}
          <motion.button
            onClick={handleLike}
            whileTap={{ scale: 0.88 }}
            aria-label="Like product"
            className={cn(
              "p-2 rounded-lg border transition-all duration-200 shrink-0",
              interaction === 'like'
                ? "bg-emerald-50 dark:bg-emerald-900/30 border-emerald-300 dark:border-emerald-600 text-emerald-600 dark:text-emerald-400"
                : "border-gray-200 dark:border-slate-600 text-gray-400 dark:text-slate-500 hover:border-emerald-300 hover:text-emerald-500"
            )}
          >
            <ThumbsUp className="w-3.5 h-3.5" />
          </motion.button>

          {/* Dislike */}
          <motion.button
            onClick={handleDislike}
            whileTap={{ scale: 0.88 }}
            aria-label="Dislike product"
            className={cn(
              "p-2 rounded-lg border transition-all duration-200 shrink-0",
              interaction === 'dislike'
                ? "bg-red-50 dark:bg-red-900/30 border-red-300 dark:border-red-600 text-red-500 dark:text-red-400"
                : "border-gray-200 dark:border-slate-600 text-gray-400 dark:text-slate-500 hover:border-red-300 hover:text-red-400"
            )}
          >
            <ThumbsDown className="w-3.5 h-3.5" />
          </motion.button>

          {/* View Product */}
          <a
            href={product.link || '#'}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              if (!product.link || product.link === '#') {
                e.preventDefault();
                console.error('Product link unavailable for:', product.title);
                return;
              }
              handleViewProduct();
            }}
            className={cn(
              "flex-1 flex items-center justify-center gap-1.5 py-2 px-3 text-sm font-medium rounded-lg transition-all duration-200",
              !product.link || product.link === '#'
                ? "bg-gray-300 dark:bg-gray-600 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                : "bg-linear-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600"
            )}
          >
            View
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
