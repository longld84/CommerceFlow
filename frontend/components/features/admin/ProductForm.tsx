"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Upload } from "lucide-react";
import { adminCatalogService } from "@/services/admin.catalog.service";
import { productService } from "@/services/product.service";
import {
  Category,
  Product,
  ProductImageRequestPayload,
  ProductVariantRequestPayload,
} from "@/types/product.types";
import { ROUTES } from "@/constants/routes";
import { useToastStore } from "@/store/useToastStore";

const SUGGESTED_STYLES = [
  "Minimalist",
  "Nordic",
  "Vintage",
  "Modern",
  "Industrial",
];
const SUGGESTED_MATERIALS = [
  "Gỗ Sồi",
  "Gốm Bát Tràng",
  "Mây Tre Đan",
  "Thủy Tinh",
  "Kim Loại",
];

function mergeSuggestions(dbValues: string[], defaults: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of [...dbValues, ...defaults]) {
    const val = raw.trim();
    if (!val) continue;
    const key = val.toLocaleLowerCase("vi");
    if (!seen.has(key)) {
      seen.add(key);
      result.push(val);
    }
  }
  return result;
}

interface ProductFormProps {
  mode: "create" | "edit";
  initialProduct?: Product;
}

export function ProductForm({ mode, initialProduct }: ProductFormProps) {
  const router = useRouter();
  const toast = useToastStore();

  const [categories, setCategories] = useState<Category[]>([]);
  const [styleOptions, setStyleOptions] = useState<string[]>(SUGGESTED_STYLES);
  const [materialOptions, setMaterialOptions] =
    useState<string[]>(SUGGESTED_MATERIALS);
  const [categoryId, setCategoryId] = useState<string>(
    initialProduct?.category?.id ? String(initialProduct.category.id) : ""
  );
  const [name, setName] = useState(initialProduct?.name || "");
  const [slug, setSlug] = useState(initialProduct?.slug || "");
  const [style, setStyle] = useState(initialProduct?.style || "");
  const [material, setMaterial] = useState(initialProduct?.material || "");
  const [description, setDescription] = useState(
    initialProduct?.description || ""
  );
  const [isFeatured, setIsFeatured] = useState(
    Boolean(initialProduct?.isFeatured)
  );

  const [variants, setVariants] = useState<ProductVariantRequestPayload[]>(
    initialProduct?.variants?.length
      ? initialProduct.variants.map((v) => ({
          id: v.id,
          sku: v.sku,
          color: v.color || "",
          size: v.size || "",
          price: v.price,
          stockQuantity: v.stockQuantity,
          imageUrl: v.imageUrl || "",
        }))
      : [
          {
            sku: "",
            color: "",
            size: "",
            price: 0,
            stockQuantity: 10,
            imageUrl: "",
          },
        ]
  );

  const [images, setImages] = useState<ProductImageRequestPayload[]>(
    initialProduct?.images?.length
      ? initialProduct.images.map((img, idx) => ({
          id: img.id,
          imageUrl: img.imageUrl,
          publicId: img.publicId,
          isThumbnail: img.isThumbnail,
          displayOrder: img.displayOrder ?? idx,
        }))
      : []
  );

  const [sessionUploadedPublicIds, setSessionUploadedPublicIds] = useState<
    string[]
  >([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminCatalogService
      .getCategories()
      .then((res) => {
        const cats = res.data || [];
        setCategories(cats);
        if (!categoryId && cats.length > 0) {
          setCategoryId(String(cats[0].id));
        }
      })
      .catch(() => {});

    productService
      .getFilterOptions()
      .then((res) => {
        if (res.data) {
          setStyleOptions(
            mergeSuggestions(res.data.styles || [], SUGGESTED_STYLES)
          );
          setMaterialOptions(
            mergeSuggestions(res.data.materials || [], SUGGESTED_MATERIALS)
          );
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const flatCategoryOptions = useMemo(() => {
    const result: { id: number; label: string }[] = [];
    const walk = (nodes: Category[], prefix: string) => {
      for (const node of nodes) {
        result.push({ id: node.id, label: `${prefix}${node.name}` });
        if (node.children?.length) {
          walk(node.children, `${prefix}── `);
        }
      }
    };
    walk(categories, "");
    return result;
  }, [categories]);

  const handleUploadFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    setError(null);
    try {
      const uploaded: ProductImageRequestPayload[] = [];
      const newPublicIds: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const res = await adminCatalogService.uploadMedia(
          files[i],
          "commerceflow/products"
        );
        uploaded.push({
          imageUrl: res.data.url,
          publicId: res.data.publicId,
          isThumbnail: images.length === 0 && i === 0,
          displayOrder: images.length + i,
        });
        if (res.data.publicId) {
          newPublicIds.push(res.data.publicId);
        }
      }
      setImages((prev) => [...prev, ...uploaded]);
      setSessionUploadedPublicIds((prev) => [...prev, ...newPublicIds]);
      toast.success(
        "Tải ảnh thành công",
        `Đã tải lên ${uploaded.length} ảnh sản phẩm.`
      );
    } catch (err) {
      const reason =
        err instanceof Error
          ? err.message
          : "Upload ảnh lên Cloudinary thất bại";
      setError(reason);
      toast.error("Tải ảnh thất bại", reason);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleRemoveImage = async (index: number) => {
    const target = images[index];
    if (
      target.publicId &&
      sessionUploadedPublicIds.includes(target.publicId)
    ) {
      await adminCatalogService.deleteMedia(target.publicId).catch(() => {});
      setSessionUploadedPublicIds((prev) =>
        prev.filter((pid) => pid !== target.publicId)
      );
    }
    setImages((prev) => {
      const next = prev.filter((_, i) => i !== index);
      if (next.length > 0 && !next.some((img) => img.isThumbnail)) {
        next[0] = { ...next[0], isThumbnail: true };
      }
      return next.map((img, i) => ({ ...img, displayOrder: i }));
    });
  };

  const handleCancel = async () => {
    if (sessionUploadedPublicIds.length > 0) {
      await Promise.allSettled(
        sessionUploadedPublicIds.map((pid) =>
          adminCatalogService.deleteMedia(pid)
        )
      );
    }
    router.push(ROUTES.ADMIN.PRODUCTS);
  };

  const handleSave = async (publish: boolean) => {
    setError(null);

    if (!categoryId) {
      const reason = "Vui lòng chọn danh mục sản phẩm.";
      setError(reason);
      toast.error("Chưa thể lưu sản phẩm", reason);
      return;
    }
    if (!name.trim()) {
      const reason = "Vui lòng nhập tên sản phẩm.";
      setError(reason);
      toast.error("Chưa thể lưu sản phẩm", reason);
      return;
    }
    if (publish && variants.length === 0) {
      const reason =
        "Sản phẩm mở bán công khai bắt buộc phải có ít nhất 1 biến thể.";
      setError(reason);
      toast.error("Chưa thể lưu sản phẩm", reason);
      return;
    }
    if (variants.some((v) => !v.sku.trim())) {
      const reason = "Tất cả biến thể phải có mã SKU.";
      setError(reason);
      toast.error("Chưa thể lưu sản phẩm", reason);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        categoryId: Number(categoryId),
        name: name.trim(),
        slug: slug.trim() || undefined,
        description: description.trim() || undefined,
        material: material.trim() || undefined,
        style: style.trim() || undefined,
        isActive: publish,
        isFeatured,
        variants: variants.map((v) => ({
          id: v.id,
          sku: v.sku.trim(),
          color: v.color?.trim() || undefined,
          size: v.size?.trim() || undefined,
          price: Number(v.price),
          stockQuantity: Number(v.stockQuantity),
          imageUrl: v.imageUrl?.trim() || undefined,
        })),
        images: images.map((img, idx) => ({
          ...img,
          displayOrder: idx,
        })),
      };

      if (mode === "edit" && initialProduct) {
        await adminCatalogService.updateProduct(initialProduct.id, payload);
        toast.success(
          "Cập nhật sản phẩm thành công",
          `Đã lưu thay đổi cho "${payload.name}" (${
            publish ? "Đang bán" : "Bản nháp"
          }).`
        );
      } else {
        await adminCatalogService.createProduct(payload);
        toast.success(
          "Thêm sản phẩm thành công",
          `Đã tạo "${payload.name}" (${publish ? "Đang bán" : "Bản nháp"}).`
        );
      }

      router.push(ROUTES.ADMIN.PRODUCTS);
      router.refresh();
    } catch (err) {
      const reason =
        err instanceof Error ? err.message : "Lưu sản phẩm thất bại";
      setError(reason);
      toast.error(
        mode === "edit"
          ? "Cập nhật sản phẩm thất bại"
          : "Thêm sản phẩm thất bại",
        reason
      );
    } finally {
      setSubmitting(false);
    }
  };

  const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C86D51] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F5]";
  const fieldClass =
    "mt-1 w-full rounded-xl border border-[#E6DFD5] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#1E1C1A] transition-colors focus-visible:border-[#C86D51] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C86D51]/30";
  const smallFieldClass =
    "mt-1 w-full rounded-lg border border-[#E6DFD5] bg-[#FAF8F5] px-2.5 py-1.5 text-xs text-[#1E1C1A] transition-colors focus-visible:border-[#C86D51] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C86D51]/30";

  return (
    <div className="max-w-5xl space-y-6">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
        >
          {error}
        </div>
      )}

      {/* Thông tin cơ bản */}
      <section className="space-y-4 rounded-xl border border-[#E6DFD5] bg-[#FAF8F5] p-6">
        <h2 className="font-serif text-xl font-semibold text-[#1E1C1A]">
          1. Thông tin sản phẩm
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="product-name"
              className="block text-xs font-semibold text-[#1E1C1A]"
            >
              Tên sản phẩm *
            </label>
            <input
              id="product-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="VD: Đèn bàn gốm Nordic"
              className={fieldClass}
            />
          </div>

          <div>
            <label
              htmlFor="product-category"
              className="block text-xs font-semibold text-[#1E1C1A]"
            >
              Danh mục *
            </label>
            <select
              id="product-category"
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className={fieldClass}
            >
              <option value="">-- Chọn danh mục --</option>
              {flatCategoryOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="product-style"
              className="block text-xs font-semibold text-[#1E1C1A]"
            >
              Phong cách (Style)
            </label>
            <input
              id="product-style"
              list="product-style-options"
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              placeholder="Nordic, Minimalist…"
              className={fieldClass}
            />
            <datalist id="product-style-options">
              {styleOptions.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </div>

          <div>
            <label
              htmlFor="product-material"
              className="block text-xs font-semibold text-[#1E1C1A]"
            >
              Chất liệu (Material)
            </label>
            <input
              id="product-material"
              list="product-material-options"
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              placeholder="Gỗ Sồi, Gốm Bát Tràng…"
              className={fieldClass}
            />
            <datalist id="product-material-options">
              {materialOptions.map((m) => (
                <option key={m} value={m} />
              ))}
            </datalist>
          </div>

          <div>
            <label
              htmlFor="product-slug"
              className="block text-xs font-semibold text-[#1E1C1A]"
            >
              Slug URL (để trống để tự sinh)
            </label>
            <input
              id="product-slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="den-ban-gom-nordic"
              className={fieldClass}
            />
          </div>

          <div className="flex items-center pt-5">
            <label
              htmlFor="product-featured"
              className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#1E1C1A]"
            >
              <input
                id="product-featured"
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 rounded border-[#D8CFC3] accent-[#C86D51]"
              />
              Ghim sản phẩm nổi bật trên Trang chủ
            </label>
          </div>
        </div>

        <div>
          <label
            htmlFor="product-description"
            className="block text-xs font-semibold text-[#1E1C1A]"
          >
            Mô tả chi tiết
          </label>
          <textarea
            id="product-description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Mô tả kích thước, công năng, gợi ý bài trí…"
            className={fieldClass}
          />
        </div>
      </section>

      {/* Gallery Cloudinary */}
      <section className="space-y-4 rounded-xl border border-[#E6DFD5] bg-[#FAF8F5] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#1E1C1A]">
              2. Thư viện ảnh (Cloudinary)
            </h2>
            <p className="mt-0.5 text-xs text-[#6E665E]">
              Chấp nhận JPEG, PNG, WebP (≤ 5MB). Chọn 1 ảnh làm Thumbnail chính.
            </p>
          </div>
          <label
            htmlFor="product-gallery-upload"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#C86D51] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#B35B40] focus-within:ring-2 focus-within:ring-[#C86D51] focus-within:ring-offset-2 focus-within:ring-offset-[#FAF8F5]"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            {uploading ? "Đang tải lên…" : "Tải ảnh lên"}
            <input
              id="product-gallery-upload"
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={handleUploadFiles}
              disabled={uploading}
              className="sr-only"
            />
          </label>
        </div>

        {images.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 md:grid-cols-5">
            {images.map((img, idx) => (
              <div
                key={`${img.imageUrl}-${idx}`}
                className="space-y-2 rounded-xl border border-[#E6DFD5] bg-[#F2ECE4]/50 p-2"
              >
                <img
                  src={img.imageUrl}
                  alt={`Preview ${idx + 1}`}
                  width={200}
                  height={200}
                  className="aspect-square w-full rounded-lg bg-[#E8E0D5] object-cover"
                />
                <div className="flex items-center justify-between text-[11px]">
                  <label className="inline-flex cursor-pointer items-center gap-1 font-medium text-[#1E1C1A]">
                    <input
                      type="radio"
                      name="product-thumbnail"
                      checked={Boolean(img.isThumbnail)}
                      onChange={() =>
                        setImages((prev) =>
                          prev.map((item, i) => ({
                            ...item,
                            isThumbnail: i === idx,
                          }))
                        )
                      }
                      className="accent-[#C86D51]"
                    />
                    Thumbnail
                  </label>
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    className={`rounded px-1 font-medium text-red-600 hover:underline ${focusRing}`}
                  >
                    Xóa
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[#D8CFC3] bg-[#F2ECE4]/40 p-6 text-center text-xs text-[#6E665E]">
            Chưa có ảnh nào. Bấm &ldquo;Tải ảnh lên&rdquo; để upload ảnh lên
            Cloudinary.
          </div>
        )}
      </section>

      {/* Biến thể */}
      <section className="space-y-4 rounded-xl border border-[#E6DFD5] bg-[#FAF8F5] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#1E1C1A]">
              3. Biến thể sản phẩm (SKU, Màu sắc, Kích thước, Giá &amp; Tồn kho)
            </h2>
            <p className="mt-0.5 text-xs text-[#6E665E]">
              Giá gốc sản phẩm sẽ tự động lấy theo giá biến thể thấp nhất.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setVariants((prev) => [
                ...prev,
                {
                  sku: "",
                  color: "",
                  size: "",
                  price: 0,
                  stockQuantity: 0,
                  imageUrl: "",
                },
              ])
            }
            className={`inline-flex items-center gap-1 rounded-full border border-[#E6DFD5] bg-[#F2ECE4] px-3.5 py-1.5 text-xs font-semibold text-[#1E1C1A] transition-colors hover:bg-[#E6DFD5] ${focusRing}`}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Thêm biến thể
          </button>
        </div>

        <div className="space-y-3">
          {variants.map((v, idx) => (
            <div
              key={v.id ?? `new-${idx}`}
              className="space-y-3 rounded-xl border border-[#E6DFD5] bg-[#F2ECE4]/55 p-4"
            >
              <div className="flex items-center justify-between border-b border-[#E6DFD5] pb-2">
                <span className="text-xs font-bold tabular-nums text-[#1E1C1A]">
                  Biến thể #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setVariants((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className={`rounded px-1.5 py-0.5 text-xs font-medium text-red-600 hover:underline ${focusRing}`}
                >
                  Xóa biến thể
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label
                    htmlFor={`variant-sku-${idx}`}
                    className="block text-[11px] font-semibold text-[#6E665E]"
                  >
                    SKU *
                  </label>
                  <input
                    id={`variant-sku-${idx}`}
                    required
                    placeholder="VD: BAN-B01-NAU"
                    value={v.sku}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, sku: e.target.value } : item
                        )
                      )
                    }
                    className={smallFieldClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor={`variant-color-${idx}`}
                    className="block text-[11px] font-semibold text-[#6E665E]"
                  >
                    Màu sắc
                  </label>
                  <input
                    id={`variant-color-${idx}`}
                    placeholder="VD: Nâu óc chó"
                    value={v.color || ""}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, color: e.target.value } : item
                        )
                      )
                    }
                    className={smallFieldClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor={`variant-size-${idx}`}
                    className="block text-[11px] font-semibold text-[#6E665E]"
                  >
                    Kích thước
                  </label>
                  <input
                    id={`variant-size-${idx}`}
                    placeholder="VD: 60x120cm, S, M, L…"
                    value={v.size || ""}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, size: e.target.value } : item
                        )
                      )
                    }
                    className={smallFieldClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor={`variant-price-${idx}`}
                    className="block text-[11px] font-semibold text-[#6E665E]"
                  >
                    Giá bán (VNĐ) *
                  </label>
                  <input
                    id={`variant-price-${idx}`}
                    required
                    type="number"
                    min={0}
                    placeholder="VD: 350000"
                    value={v.price}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((item, i) =>
                          i === idx
                            ? { ...item, price: Number(e.target.value) }
                            : item
                        )
                      )
                    }
                    className={`${smallFieldClass} tabular-nums`}
                  />
                </div>

                <div>
                  <label
                    htmlFor={`variant-stock-${idx}`}
                    className="block text-[11px] font-semibold text-[#6E665E]"
                  >
                    Số lượng tồn kho *
                  </label>
                  <input
                    id={`variant-stock-${idx}`}
                    required
                    type="number"
                    min={0}
                    placeholder="VD: 10"
                    value={v.stockQuantity}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((item, i) =>
                          i === idx
                            ? {
                                ...item,
                                stockQuantity: Number(e.target.value),
                              }
                            : item
                        )
                      )
                    }
                    className={`${smallFieldClass} tabular-nums`}
                  />
                </div>

                <div>
                  <label
                    htmlFor={`variant-image-${idx}`}
                    className="block text-[11px] font-semibold text-[#6E665E]"
                  >
                    Ảnh biến thể
                  </label>
                  <select
                    id={`variant-image-${idx}`}
                    value={v.imageUrl || ""}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((item, i) =>
                          i === idx
                            ? { ...item, imageUrl: e.target.value }
                            : item
                        )
                      )
                    }
                    className={smallFieldClass}
                  >
                    <option value="">-- Ảnh mặc định --</option>
                    {images.map((img, imgIdx) => (
                      <option key={img.imageUrl} value={img.imageUrl}>
                        Ảnh #{imgIdx + 1}{" "}
                        {img.isThumbnail ? "(Thumbnail)" : ""}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Action Footer */}
      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={handleCancel}
          disabled={submitting}
          className={`rounded-full border border-[#E6DFD5] bg-[#FAF8F5] px-5 py-2.5 text-xs font-semibold text-[#1E1C1A] transition-colors hover:bg-[#F2ECE4] ${focusRing}`}
        >
          Hủy
        </button>
        <button
          type="button"
          onClick={() => handleSave(false)}
          disabled={submitting || uploading}
          className={`rounded-full border border-[#1E1C1A]/25 bg-[#F2ECE4] px-5 py-2.5 text-xs font-semibold text-[#1E1C1A] transition-colors hover:bg-[#E6DFD5] disabled:opacity-50 ${focusRing}`}
        >
          {submitting ? "Đang lưu…" : "Lưu bản nháp"}
        </button>
        <button
          type="button"
          onClick={() => handleSave(true)}
          disabled={submitting || uploading}
          className={`rounded-full bg-[#C86D51] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#B35B40] disabled:opacity-50 ${focusRing}`}
        >
          {submitting ? "Đang lưu…" : "Lưu & Mở bán"}
        </button>
      </div>
    </div>
  );
}
