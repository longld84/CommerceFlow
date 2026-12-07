"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Category } from "@/types/product.types";

interface BentoCategoriesProps {
  categories: Category[];
  loading: boolean;
}

const BENTO_SPANS = [
  "lg:col-span-6 lg:row-span-2 min-h-[300px] lg:min-h-[460px]",
  "lg:col-span-6 lg:row-span-1 min-h-[220px]",
  "lg:col-span-3 lg:row-span-1 min-h-[220px]",
  "lg:col-span-3 lg:row-span-1 min-h-[220px]",
  "lg:col-span-4 lg:row-span-1 min-h-[220px]",
  "lg:col-span-8 lg:row-span-1 min-h-[220px]",
  "lg:col-span-6 lg:row-span-1 min-h-[220px]",
  "lg:col-span-6 lg:row-span-1 min-h-[220px]",
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

function ArchitecturalLineArt({ variant }: { variant: number }) {
  const mod = variant % 3;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 160"
      fill="none"
      className="pointer-events-none absolute right-2 top-2 h-36 w-48 text-[#1E1C1A]/[0.12] transition-transform duration-700 ease-out group-hover:scale-105"
    >
      {mod === 0 && (
        <>
          <path
            d="M40 150V76C40 42.863 66.863 16 100 16C133.137 16 160 42.863 160 76V150"
            stroke="currentColor"
            strokeWidth="1.25"
          />
          <path
            d="M72 150V92C72 76.536 84.536 64 100 64C115.464 64 128 76.536 128 92V150"
            stroke="#C86D51"
            strokeWidth="1.25"
          />
          <line x1="20" y1="150" x2="220" y2="150" stroke="currentColor" strokeWidth="1" />
        </>
      )}
      {mod === 1 && (
        <>
          <circle cx="135" cy="70" r="46" stroke="currentColor" strokeWidth="1.25" />
          <path
            d="M84 142C84 118 106 104 135 104C164 104 186 118 186 142"
            stroke="#C86D51"
            strokeWidth="1.25"
          />
          <line x1="135" y1="12" x2="135" y2="148" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 4" />
        </>
      )}
      {mod === 2 && (
        <>
          <rect x="64" y="26" width="112" height="112" rx="4" stroke="currentColor" strokeWidth="1.25" />
          <path
            d="M96 138C96 105 110 82 120 62C130 82 144 105 144 138"
            stroke="#C86D51"
            strokeWidth="1.25"
          />
          <circle cx="120" cy="48" r="8" stroke="currentColor" strokeWidth="1.25" />
        </>
      )}
    </svg>
  );
}

export function BentoCategories({ categories, loading }: BentoCategoriesProps) {
  if (categories.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#D8CFC3] bg-[#F2ECE4]/50 p-12 text-center text-sm text-[#6E665E]">
        {loading ? "Đang tải danh mục không gian…" : "Chưa có danh mục nào."}
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:auto-rows-[225px]"
    >
      {categories.slice(0, 8).map((cat, idx) => {
        const spanClass =
          BENTO_SPANS[idx] || "lg:col-span-4 lg:row-span-1 min-h-[220px]";
        const isHeroTile = idx === 0;

        return (
          <motion.div
            key={cat.id}
            variants={itemVariants}
            className={spanClass}
          >
            <Link
              href={`/products?categorySlug=${cat.slug}`}
              className="group relative flex h-full w-full flex-col justify-end overflow-hidden rounded-xl border border-[#E6DFD5] bg-[#F2ECE4] p-6 transition-[border-color,box-shadow] duration-500 hover:border-[#C86D51]/50 hover:shadow-[0_24px_48px_-24px_rgba(30,28,26,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C86D51] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F5]"
            >
              {cat.imageUrl ? (
                <>
                  <img
                    src={cat.imageUrl}
                    alt={cat.name}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#1E1C1A]/80 via-[#1E1C1A]/20 to-transparent transition-opacity duration-500 group-hover:from-[#1E1C1A]/90"
                  />
                </>
              ) : (
                <>
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-br from-[#F2ECE4] via-[#EDE5DA] to-[#E3D9CB]"
                  />
                  <ArchitecturalLineArt variant={idx} />
                </>
              )}

              <div className="relative z-10 flex items-end justify-between gap-4">
                <div className="min-w-0">
                  <span
                    className={`inline-block text-[10px] font-semibold uppercase tracking-[0.2em] tabular-nums ${
                      cat.imageUrl ? "text-[#FAF8F5]/80" : "text-[#6E665E]"
                    }`}
                  >
                    {cat.children && cat.children.length > 0
                      ? `${cat.children.length} dòng sản phẩm`
                      : "Bộ sưu tập"}
                  </span>
                  <h3
                    className={`mt-1.5 font-serif font-semibold leading-tight text-balance ${
                      isHeroTile ? "text-3xl sm:text-4xl" : "text-2xl"
                    } ${cat.imageUrl ? "text-[#FAF8F5]" : "text-[#1E1C1A]"}`}
                  >
                    {cat.name}
                  </h3>
                  {isHeroTile && cat.description && (
                    <p
                      className={`mt-2 line-clamp-2 max-w-md text-xs leading-relaxed ${
                        cat.imageUrl ? "text-[#FAF8F5]/80" : "text-[#6E665E]"
                      }`}
                    >
                      {cat.description}
                    </p>
                  )}
                </div>

                <span
                  aria-hidden="true"
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-[background-color,border-color,color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 ${
                    cat.imageUrl
                      ? "border-[#FAF8F5]/35 bg-[#FAF8F5]/15 text-[#FAF8F5] backdrop-blur-md group-hover:bg-[#C86D51] group-hover:border-[#C86D51]"
                      : "border-[#D8CFC3] bg-[#FAF8F5] text-[#1E1C1A] group-hover:bg-[#C86D51] group-hover:text-white group-hover:border-[#C86D51]"
                  }`}
                >
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
