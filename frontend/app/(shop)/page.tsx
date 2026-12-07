"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight, Sparkles, X } from "lucide-react";
import { productService } from "@/services/product.service";
import { Category, Product } from "@/types/product.types";
import { ProductCard } from "@/components/features/product/ProductCard";
import { InfiniteMarquee } from "@/components/features/home/InfiniteMarquee";
import { BentoCategories } from "@/components/features/home/BentoCategories";
import { formatCurrency } from "@/lib/utils";

const STYLE_COLLECTIONS = [
  {
    name: "Nordic",
    eyebrow: "01 · Bắc Âu",
    title: "Nordic Serenity",
    materialTag: "Gỗ sồi sáng · Xanh rêu",
    description:
      "Gỗ sồi sáng màu, vải bouclé mộc mạc và điểm nhấn xanh rêu tự nhiên dịu mắt.",
    surfaceClass: "bg-[#F2ECE4] border-[#4A5D4E]/25 hover:border-[#4A5D4E]",
    accentColor: "#4A5D4E",
    swatchColors: ["#E6D8C5", "#4A5D4E"],
  },
  {
    name: "Minimalist",
    eyebrow: "02 · Tối Giản",
    title: "Quiet Minimalism",
    materialTag: "Trắng vôi · Đá xám",
    description:
      "Đường nét kiến trúc tinh gọn, bề mặt đá xám thô và khoảng thở thanh tĩnh.",
    surfaceClass: "bg-[#E6E2DC]/65 border-[#8C8881]/30 hover:border-[#1E1C1A]/50",
    accentColor: "#8C8881",
    swatchColors: ["#E6E2DC", "#8C8881"],
  },
  {
    name: "Vintage",
    eyebrow: "03 · Hoài Niệm",
    title: "Warm Vintage",
    materialTag: "Nâu óc chó · Đồng xước",
    description:
      "Gỗ óc chó trầm ấm, chi tiết đồng thau xước và gốm nung thủ công hoài cổ.",
    surfaceClass: "bg-[#F2ECE4] border-[#5C4332]/25 hover:border-[#B38B59]",
    accentColor: "#5C4332",
    swatchColors: ["#5C4332", "#B38B59"],
  },
  {
    name: "Modern",
    eyebrow: "04 · Đương Đại",
    title: "Sculptural Modern",
    materialTag: "Travertine · Xám đá",
    description:
      "Đá travertine tự nhiên, thủy tinh thổi và hình khối điêu khắc giàu tính nghệ thuật.",
    surfaceClass: "bg-[#DFD7CC]/55 border-[#3E4347]/20 hover:border-[#3E4347]",
    accentColor: "#3E4347",
    swatchColors: ["#DFD7CC", "#3E4347"],
  },
];

const sectionStagger = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const fadeUpItem = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

export default function HomePage() {
  const shouldReduceMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroImageY = useTransform(scrollYProgress, [0, 1], [0, 36]);

  const [categories, setCategories] = useState<Category[]>([]);
  const [newProducts, setNewProducts] = useState<Product[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeHotspot, setActiveHotspot] = useState<"chair" | "vase" | null>(
    null
  );

  useEffect(() => {
    if (!activeHotspot) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveHotspot(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeHotspot]);

  useEffect(() => {
    let active = true;
    const loadHomeData = async () => {
      try {
        const [catRes, newestRes, bestRes] = await Promise.allSettled([
          productService.getCategories(),
          productService.getProducts({ sortBy: "newest", page: 0, size: 4 }),
          productService.getProducts({ sortBy: "bestseller", page: 0, size: 4 }),
        ]);

        if (!active) return;
        if (catRes.status === "fulfilled") {
          setCategories(catRes.value.data || []);
        }
        if (newestRes.status === "fulfilled") {
          setNewProducts(newestRes.value.data?.content || []);
        }
        if (bestRes.status === "fulfilled") {
          setBestSellers(bestRes.value.data?.content || []);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const newProductIds = new Set(newProducts.map((p) => p.id));

  const heroFeatured = bestSellers[0] || newProducts[0];
  const heroFeaturedImage =
    heroFeatured?.images?.find((img) => img.isThumbnail)?.imageUrl ||
    heroFeatured?.images?.[0]?.imageUrl ||
    "/images/hero-nordic.jpg";
  const heroFeaturedPrice =
    heroFeatured?.minPrice ?? heroFeatured?.basePrice ?? 1450000;

  const hotspotChair = newProducts[0];
  const hotspotVase = bestSellers[0] || newProducts[1];

  const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C86D51] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F5]";

  return (
    <div className="bg-[#FAF8F5] text-[#1E1C1A] pb-24">
      {/* 1. Asymmetric Editorial Hero Section */}
      <section
        ref={heroRef}
        className="relative overflow-hidden pt-8 pb-16 sm:pt-12 lg:pt-16 lg:pb-24"
      >
        <div className="container mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Left Editorial Column */}
            <motion.div
              variants={sectionStagger}
              initial={shouldReduceMotion ? "visible" : "hidden"}
              animate="visible"
              className="lg:col-span-5 space-y-7"
            >
              <motion.div variants={fadeUpItem}>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#E6DFD5] bg-[#F2ECE4] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6E665E]">
                  <Sparkles
                    className="h-3 w-3 text-[#C86D51]"
                    aria-hidden="true"
                  />
                  Autumn / Winter Atelier
                </span>
              </motion.div>

              <motion.h1
                variants={fadeUpItem}
                className="font-serif text-5xl font-medium leading-[1.04] tracking-tight text-balance text-[#1E1C1A] sm:text-6xl xl:text-[68px]"
              >
                Nghệ thuật sống{" "}
                <span className="italic font-normal text-[#C86D51]">
                  ấm áp
                </span>{" "}
                trong từng đường nét
              </motion.h1>

              <motion.p
                variants={fadeUpItem}
                className="max-w-md text-base leading-relaxed text-[#6E665E]"
              >
                Bộ sưu tập nội thất Bắc Âu, gốm thủ công và đèn trang trí tuyển
                chọn — tôn vinh chất liệu tự nhiên và sự tĩnh tại trong không
                gian sống.
              </motion.p>

              <motion.div
                variants={fadeUpItem}
                className="flex flex-wrap items-center gap-4 pt-1"
              >
                <Link
                  href="/products"
                  className={`inline-flex items-center gap-2.5 rounded-full bg-[#C86D51] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] text-white shadow-sm transition-[background-color,box-shadow] duration-300 hover:bg-[#B35B40] hover:shadow-md ${focusRing}`}
                >
                  Khám phá bộ sưu tập
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/products?style=Nordic"
                  className={`inline-flex items-center gap-2 rounded-full border border-[#1E1C1A]/20 bg-transparent px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#1E1C1A] transition-[background-color,border-color] duration-300 hover:border-[#1E1C1A] hover:bg-[#F2ECE4] ${focusRing}`}
                >
                  Phong cách Nordic
                </Link>
              </motion.div>

              <motion.div
                variants={fadeUpItem}
                className="grid max-w-md grid-cols-3 gap-6 border-t border-[#E6DFD5] pt-6"
              >
                <div>
                  <p className="font-serif text-2xl font-semibold tabular-nums text-[#1E1C1A]">
                    120+
                  </p>
                  <p className="text-[11px] uppercase tracking-wider text-[#6E665E]">
                    Thiết kế độc bản
                  </p>
                </div>
                <div>
                  <p className="font-serif text-2xl font-semibold tabular-nums text-[#1E1C1A]">
                    100%
                  </p>
                  <p className="text-[11px] uppercase tracking-wider text-[#6E665E]">
                    Chất liệu tự nhiên
                  </p>
                </div>
                <div>
                  <p className="font-serif text-2xl font-semibold text-[#1E1C1A]">
                    Nordic
                  </p>
                  <p className="text-[11px] uppercase tracking-wider text-[#6E665E]">
                    Curated Living
                  </p>
                </div>
              </motion.div>
            </motion.div>

            {/* Right Nordic Interior Showcase + Floating Product Card */}
            <motion.div
              initial={
                shouldReduceMotion
                  ? { opacity: 1, scale: 1 }
                  : { opacity: 0, scale: 0.97 }
              }
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="relative lg:col-span-7"
            >
              <div className="relative overflow-hidden rounded-2xl border border-[#E6DFD5] bg-[#F2ECE4] shadow-[0_30px_70px_-30px_rgba(30,28,26,0.22)]">
                <div className="aspect-[4/3] w-full overflow-hidden sm:aspect-[16/11]">
                  <motion.div
                    style={shouldReduceMotion ? undefined : { y: heroImageY }}
                    className="h-full w-full scale-105"
                  >
                    <img
                      src="/images/hero-nordic.jpg"
                      alt="Không gian nội thất Nordic ấm cúng"
                      width={1200}
                      height={825}
                      fetchPriority="high"
                      decoding="sync"
                      className="h-full w-full object-cover transition-transform duration-1000 hover:scale-[1.03]"
                    />
                  </motion.div>
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1E1C1A]/20 via-transparent to-transparent"
                />

                {/* Lookbook Hotspot 1: Nordic Bouclé Armchair */}
                <div className="absolute left-[26%] top-[52%] z-20">
                  <button
                    type="button"
                    aria-label="Xem nhanh Ghế thư giãn Bouclé Kem"
                    aria-expanded={activeHotspot === "chair"}
                    onClick={() =>
                      setActiveHotspot((prev) =>
                        prev === "chair" ? null : "chair"
                      )
                    }
                    className={`group relative flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full ${focusRing}`}
                  >
                    {!shouldReduceMotion && (
                      <span
                        aria-hidden="true"
                        className="absolute h-7 w-7 animate-ping rounded-full bg-[#FAF8F5]/60"
                      />
                    )}
                    <span className="relative flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#FAF8F5] bg-[#C86D51] shadow-md transition-transform duration-300 group-hover:scale-125" />
                  </button>

                  {activeHotspot === "chair" && (
                    <div className="absolute left-4 top-2 z-30 w-56 rounded-xl border border-[#E6DFD5] bg-[#FAF8F5]/95 p-3.5 shadow-xl backdrop-blur-md">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C86D51]">
                          Lookbook · Ghế
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveHotspot(null)}
                          aria-label="Đóng xem nhanh"
                          className="rounded p-0.5 text-[#6E665E] hover:text-[#1E1C1A]"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="mt-1 font-sans text-sm font-medium text-[#1E1C1A]">
                        {hotspotChair?.name || "Ghế Thư Giãn Bouclé Kem"}
                      </p>
                      <p className="mt-0.5 text-xs tabular-nums font-semibold text-[#1E1C1A]">
                        {formatCurrency(
                          hotspotChair?.minPrice ??
                            hotspotChair?.basePrice ??
                            6850000
                        )}
                      </p>
                      <Link
                        href={
                          hotspotChair
                            ? `/products/${hotspotChair.slug}`
                            : "/products?style=Nordic"
                        }
                        className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#C86D51] hover:underline"
                      >
                        Xem sản phẩm
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </div>
                  )}
                </div>

                {/* Lookbook Hotspot 2: Travertine Table & Terracotta Vase */}
                <div className="hidden sm:block absolute left-[56%] top-[60%] z-20">
                  <button
                    type="button"
                    aria-label="Xem nhanh Bình gốm Terracotta & Bàn Travertine"
                    aria-expanded={activeHotspot === "vase"}
                    onClick={() =>
                      setActiveHotspot((prev) =>
                        prev === "vase" ? null : "vase"
                      )
                    }
                    className={`group relative flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full ${focusRing}`}
                  >
                    {!shouldReduceMotion && (
                      <span
                        aria-hidden="true"
                        className="absolute h-7 w-7 animate-ping rounded-full bg-[#FAF8F5]/60"
                      />
                    )}
                    <span className="relative flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#FAF8F5] bg-[#1E1C1A] shadow-md transition-transform duration-300 group-hover:scale-125" />
                  </button>

                  {activeHotspot === "vase" && (
                    <div className="absolute right-4 bottom-2 z-30 w-56 rounded-xl border border-[#E6DFD5] bg-[#FAF8F5]/95 p-3.5 shadow-xl backdrop-blur-md">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C86D51]">
                          Lookbook · Gốm
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveHotspot(null)}
                          aria-label="Đóng xem nhanh"
                          className="rounded p-0.5 text-[#6E665E] hover:text-[#1E1C1A]"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="mt-1 font-sans text-sm font-medium text-[#1E1C1A]">
                        {hotspotVase?.name || "Bình Gốm Terracotta Thủ Công"}
                      </p>
                      <p className="mt-0.5 text-xs tabular-nums font-semibold text-[#1E1C1A]">
                        {formatCurrency(
                          hotspotVase?.minPrice ??
                            hotspotVase?.basePrice ??
                            1450000
                        )}
                      </p>
                      <Link
                        href={
                          hotspotVase
                            ? `/products/${hotspotVase.slug}`
                            : "/products"
                        }
                        className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#C86D51] hover:underline"
                      >
                        Xem sản phẩm
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </div>
                  )}
                </div>

                {/* Floating Product Card (bottom-right with gentle float animation) */}
                <motion.div
                  animate={shouldReduceMotion ? undefined : { y: [0, -10, 0] }}
                  transition={
                    shouldReduceMotion
                      ? undefined
                      : {
                          duration: 4.5,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }
                  }
                  className="absolute bottom-4 right-4 z-10 w-[250px] sm:bottom-7 sm:right-7 sm:w-[290px]"
                >
                  <Link
                    href={
                      heroFeatured
                        ? `/products/${heroFeatured.slug}`
                        : "/products"
                    }
                    className={`group flex items-center gap-3.5 rounded-xl border border-[#FAF8F5]/70 bg-[#FAF8F5]/90 p-3 backdrop-blur-xl shadow-[0_18px_40px_rgba(30,28,26,0.16)] transition-colors duration-300 hover:bg-[#FAF8F5] ${focusRing}`}
                  >
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#F2ECE4]">
                      <img
                        src={heroFeaturedImage}
                        alt={
                          heroFeatured?.name || "Bình Gốm Terracotta Thủ Công"
                        }
                        width={64}
                        height={64}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C86D51]">
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-[#C86D51]"
                        />
                        Tâm điểm
                      </span>
                      <p className="mt-0.5 truncate font-sans text-sm font-medium text-[#1E1C1A]">
                        {heroFeatured?.name || "Bình Gốm Terracotta"}
                      </p>
                      <div className="mt-1 flex items-center justify-between text-xs">
                        <span className="font-semibold tabular-nums text-[#1E1C1A]">
                          {formatCurrency(heroFeaturedPrice)}
                        </span>
                        <ArrowUpRight
                          aria-hidden="true"
                          className="h-3.5 w-3.5 text-[#6E665E] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#C86D51]"
                        />
                      </div>
                    </div>
                  </Link>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Infinite Marquee Divider */}
      <InfiniteMarquee />

      {/* 3. Featured Categories — Bento Grid */}
      <section className="container mx-auto px-4 pt-20 sm:px-8">
        <motion.div
          initial={
            shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C86D51]">
              Curated Spaces
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-balance text-[#1E1C1A] sm:text-4xl">
              Danh mục nổi bật
            </h2>
            <p className="mt-1.5 text-sm text-[#6E665E]">
              Chọn lọc theo từng không gian và chất liệu thủ công
            </p>
          </div>
          <Link
            href="/products"
            className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#1E1C1A] transition-colors hover:text-[#C86D51] ${focusRing}`}
          >
            Xem tất cả danh mục
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </motion.div>

        <BentoCategories categories={categories} loading={loading} />
      </section>

      {/* 4. New Arrivals — Staggered Fade-Up */}
      <section className="container mx-auto px-4 pt-24 sm:px-8">
        <motion.div
          initial={
            shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C86D51]">
              New Arrivals
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-balance text-[#1E1C1A] sm:text-4xl">
              Sản phẩm mới về
            </h2>
            <p className="mt-1.5 text-sm text-[#6E665E]">
              Những thiết kế decor mới nhất vừa cập bến Sunset Studio
            </p>
          </div>
          <Link
            href="/products?sortBy=newest"
            className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#1E1C1A] transition-colors hover:text-[#C86D51] ${focusRing}`}
          >
            Xem thêm
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </motion.div>

        {newProducts.length > 0 ? (
          <motion.div
            variants={sectionStagger}
            initial={shouldReduceMotion ? "visible" : "hidden"}
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {newProducts.map((product) => (
              <motion.div key={product.id} variants={fadeUpItem}>
                <ProductCard product={product} />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#D8CFC3] bg-[#F2ECE4]/50 p-10 text-center text-sm text-[#6E665E]">
            {loading ? "Đang tải sản phẩm…" : "Chưa có sản phẩm mới."}
          </div>
        )}
      </section>

      {/* 5. Best Sellers — Staggered Fade-Up */}
      <section className="container mx-auto px-4 pt-24 sm:px-8">
        <motion.div
          initial={
            shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C86D51]">
              Most Loved
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-balance text-[#1E1C1A] sm:text-4xl">
              Nổi bật & Bán chạy
            </h2>
            <p className="mt-1.5 text-sm text-[#6E665E]">
              Được yêu thích nhất bởi các kiến trúc sư và gia chủ
            </p>
          </div>
          <Link
            href="/products?sortBy=bestseller"
            className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#1E1C1A] transition-colors hover:text-[#C86D51] ${focusRing}`}
          >
            Xem thêm
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </motion.div>

        {bestSellers.length > 0 ? (
          <motion.div
            variants={sectionStagger}
            initial={shouldReduceMotion ? "visible" : "hidden"}
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {bestSellers.map((product) => (
              <motion.div key={product.id} variants={fadeUpItem}>
                <ProductCard
                  product={product}
                  enableViewTransition={!newProductIds.has(product.id)}
                />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#D8CFC3] bg-[#F2ECE4]/50 p-10 text-center text-sm text-[#6E665E]">
            {loading ? "Đang tải sản phẩm…" : "Chưa có sản phẩm bán chạy."}
          </div>
        )}
      </section>

      {/* 6. Editorial Style Guide — Material-Differentiated Tokens */}
      <section className="container mx-auto px-4 pt-24 sm:px-8">
        <motion.div
          initial={
            shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="mb-10"
        >
          <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C86D51]">
            Material & Style Palette
          </span>
          <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-balance text-[#1E1C1A] sm:text-4xl">
            Gợi ý phối đồ theo phong cách
          </h2>
          <p className="mt-1.5 text-sm text-[#6E665E]">
            Chọn ngôn ngữ thiết kế và sắc thái chất liệu hòa điệu cùng không
            gian của bạn
          </p>
        </motion.div>

        <motion.div
          variants={sectionStagger}
          initial={shouldReduceMotion ? "visible" : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.12 }}
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {STYLE_COLLECTIONS.map((item) => (
            <motion.div key={item.name} variants={fadeUpItem}>
              <Link
                href={`/products?style=${encodeURIComponent(item.name)}`}
                className={`group flex h-full flex-col overflow-hidden rounded-xl border transition-[border-color,box-shadow] duration-500 hover:shadow-[0_20px_45px_-22px_rgba(30,28,26,0.16)] ${item.surfaceClass} ${focusRing}`}
              >
                {/* Tactile Material Moodboard Header */}
                <div className="relative h-32 w-full overflow-hidden border-b border-[#E6DFD5]/80">
                  <div className="grid h-full w-full grid-cols-3">
                    <div
                      className="col-span-2 h-full transition-transform duration-700 ease-out group-hover:scale-105"
                      style={{ backgroundColor: item.swatchColors[0] }}
                    />
                    <div
                      className="col-span-1 h-full transition-transform duration-700 ease-out group-hover:scale-105"
                      style={{ backgroundColor: item.swatchColors[1] }}
                    />
                  </div>
                  <span
                    className="absolute bottom-3 left-4 rounded-full bg-[#FAF8F5]/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] backdrop-blur-sm"
                    style={{ color: item.accentColor }}
                  >
                    {item.eyebrow}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="font-serif text-2xl font-semibold text-[#1E1C1A] transition-colors group-hover:text-[#C86D51]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-[11px] font-medium uppercase tracking-wider text-[#6E665E]">
                      {item.materialTag}
                    </p>
                    <p className="mt-3 text-xs leading-relaxed text-[#6E665E]">
                      {item.description}
                    </p>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#1E1C1A] transition-colors group-hover:text-[#C86D51]">
                    Xem bộ sưu tập
                    <ArrowUpRight
                      aria-hidden="true"
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </section>
    </div>
  );
}
