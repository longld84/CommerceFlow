"use client";

import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { Plus, X } from "lucide-react";
import { adminCatalogService } from "@/services/admin.catalog.service";
import { Category } from "@/types/product.types";
import { AdminConfirmDialog } from "@/components/features/admin/AdminConfirmDialog";
import { useToastStore } from "@/store/useToastStore";

interface FlatCategoryOption {
  id: number;
  label: string;
  depth: number;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const toast = useToastStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [parentId, setParentId] = useState<string>("");
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await adminCatalogService.getCategories();
      setCategories(res.data || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải danh mục");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    adminCatalogService
      .getCategories()
      .then((res) => {
        if (!active) return;
        setCategories(res.data || []);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Không thể tải danh mục");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) setIsModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isModalOpen, submitting]);

  const flatParentOptions = useMemo(() => {
    const list: FlatCategoryOption[] = [];
    const walk = (nodes: Category[], depth: number, prefix: string) => {
      for (const node of nodes) {
        if (node.id !== editingId && depth < 3) {
          list.push({ id: node.id, label: `${prefix}${node.name}`, depth });
          if (node.children?.length) {
            walk(node.children, depth + 1, `${prefix}── `);
          }
        }
      }
    };
    walk(categories, 1, "");
    return list;
  }, [categories, editingId]);

  const openCreateModal = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setParentId("");
    setImageUrl("");
    setDescription("");
    setError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (cat: Category) => {
    setEditingId(cat.id);
    setName(cat.name);
    setSlug(cat.slug);
    setParentId(cat.parentId ? String(cat.parentId) : "");
    setImageUrl(cat.imageUrl || "");
    setDescription(cat.description || "");
    setError(null);
    setIsModalOpen(true);
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const res = await adminCatalogService.uploadMedia(
        file,
        "commerceflow/categories"
      );
      setImageUrl(res.data.url);
      toast.success("Tải ảnh thành công", "Đã cập nhật ảnh danh mục.");
    } catch (err) {
      const reason = err instanceof Error ? err.message : "Upload ảnh thất bại";
      setError(reason);
      toast.error("Tải ảnh thất bại", reason);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        name: name.trim(),
        slug: slug.trim() || undefined,
        parentId: parentId ? Number(parentId) : null,
        imageUrl: imageUrl.trim() || undefined,
        description: description.trim() || undefined,
      };
      if (editingId) {
        await adminCatalogService.updateCategory(editingId, payload);
        toast.success(
          "Cập nhật danh mục thành công",
          `Đã lưu thay đổi cho "${payload.name}".`
        );
      } else {
        await adminCatalogService.createCategory(payload);
        toast.success(
          "Thêm danh mục thành công",
          `Đã tạo danh mục "${payload.name}".`
        );
      }
      setIsModalOpen(false);
      await fetchCategories();
    } catch (err) {
      const reason = err instanceof Error ? err.message : "Lưu danh mục thất bại";
      setError(reason);
      toast.error(
        editingId ? "Cập nhật danh mục thất bại" : "Thêm danh mục thất bại",
        reason
      );
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError(null);
    const targetName = deleteTarget.name;
    try {
      await adminCatalogService.deleteCategory(deleteTarget.id);
      setDeleteTarget(null);
      toast.success("Xóa danh mục thành công", `Đã xóa "${targetName}".`);
      await fetchCategories();
    } catch (err) {
      const reason =
        err instanceof Error ? err.message : "Không thể xóa danh mục";
      setError(reason);
      toast.error("Xóa danh mục thất bại", reason);
    } finally {
      setDeleting(false);
    }
  };

  const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C86D51] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F5]";
  const fieldClass =
    "mt-1 w-full rounded-xl border border-[#E6DFD5] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#1E1C1A] transition-colors focus-visible:border-[#C86D51] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C86D51]/30";

  const renderRows = (nodes: Category[], depth = 0): React.ReactNode =>
    nodes.map((cat) => (
      <Fragment key={cat.id}>
        <tr className="border-t border-[#E6DFD5] transition-colors hover:bg-[#F2ECE4]/40">
          <td className="px-4 py-3 text-sm font-medium text-[#1E1C1A]">
            <span
              style={{ paddingLeft: `${depth * 20}px` }}
              className="inline-flex items-center gap-2.5"
            >
              {depth > 0 && <span className="text-[#6E665E]">└─</span>}
              {cat.imageUrl && (
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  width={32}
                  height={32}
                  loading="lazy"
                  className="h-8 w-8 rounded-lg border border-[#E6DFD5] object-cover"
                />
              )}
              <span>{cat.name}</span>
            </span>
          </td>
          <td className="px-4 py-3 text-xs text-[#6E665E]">{cat.slug}</td>
          <td className="px-4 py-3 text-xs tabular-nums text-[#6E665E]">
            Cấp {depth + 1}
          </td>
          <td className="px-4 py-3 text-xs tabular-nums font-medium text-[#1E1C1A]">
            {cat.productCount ?? 0}
          </td>
          <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
            <button
              type="button"
              onClick={() => openEditModal(cat)}
              className={`rounded-lg border border-[#E6DFD5] bg-[#FAF8F5] px-3 py-1.5 text-xs font-medium text-[#1E1C1A] transition-colors hover:bg-[#F2ECE4] ${focusRing}`}
            >
              Sửa
            </button>
            <button
              type="button"
              onClick={() => setDeleteTarget(cat)}
              className={`rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 ${focusRing}`}
            >
              Xóa
            </button>
          </td>
        </tr>
        {cat.children &&
          cat.children.length > 0 &&
          renderRows(cat.children, depth + 1)}
      </Fragment>
    ));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6DFD5] pb-5">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C86D51]">
            Taxonomy
          </span>
          <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-balance text-[#1E1C1A]">
            Quản lý Danh mục sản phẩm
          </h1>
          <p className="mt-1 text-xs text-[#6E665E]">
            Hỗ trợ cây danh mục tối đa 3 cấp. Chặn xóa nếu còn danh mục con hoặc
            sản phẩm.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className={`inline-flex items-center gap-1.5 rounded-full bg-[#C86D51] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#B35B40] ${focusRing}`}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Thêm danh mục mới
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
        >
          {error}
        </div>
      )}

      <div className="max-h-[calc(100vh-14rem)] overflow-auto rounded-xl border border-[#E6DFD5] bg-[#FAF8F5]">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#6E665E]">
            Đang tải danh mục…
          </div>
        ) : categories.length > 0 ? (
          <table className="w-full text-left">
            <thead className="sticky top-0 z-10 border-b border-[#E6DFD5] bg-[#F2ECE4] text-[11px] font-semibold uppercase tracking-wider text-[#6E665E]">
              <tr>
                <th className="px-4 py-3.5">Tên danh mục</th>
                <th className="px-4 py-3.5">Slug</th>
                <th className="px-4 py-3.5">Cấp</th>
                <th className="px-4 py-3.5">Số sản phẩm</th>
                <th className="px-4 py-3.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>{renderRows(categories)}</tbody>
          </table>
        ) : (
          <div className="p-8 text-center text-sm text-[#6E665E]">
            Chưa có danh mục nào được tạo.
          </div>
        )}
      </div>

      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="category-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 overscroll-contain"
        >
          <div
            aria-hidden="true"
            onClick={() => !submitting && setIsModalOpen(false)}
            className="fixed inset-0 bg-[#1E1C1A]/45 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full max-w-lg rounded-2xl border border-[#E6DFD5] bg-[#FAF8F5] p-6 text-[#1E1C1A] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E6DFD5] pb-3">
              <h2
                id="category-modal-title"
                className="font-serif text-2xl font-semibold text-[#1E1C1A]"
              >
                {editingId ? "Cập nhật danh mục" : "Thêm danh mục mới"}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Đóng hộp thoại"
                className={`flex h-9 w-9 items-center justify-center rounded-full border border-[#E6DFD5] text-[#6E665E] transition-colors hover:bg-[#F2ECE4] hover:text-[#1E1C1A] ${focusRing}`}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="category-name"
                  className="block text-xs font-semibold text-[#1E1C1A]"
                >
                  Tên danh mục *
                </label>
                <input
                  id="category-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={fieldClass}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="category-slug"
                    className="block text-xs font-semibold text-[#1E1C1A]"
                  >
                    Slug (để trống để tự sinh)
                  </label>
                  <input
                    id="category-slug"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="den-trang-tri"
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label
                    htmlFor="category-parent"
                    className="block text-xs font-semibold text-[#1E1C1A]"
                  >
                    Danh mục cha
                  </label>
                  <select
                    id="category-parent"
                    value={parentId}
                    onChange={(e) => setParentId(e.target.value)}
                    className={fieldClass}
                  >
                    <option value="">-- Danh mục gốc (Cấp 1) --</option>
                    {flatParentOptions.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="category-image-input"
                  className="block text-xs font-semibold text-[#1E1C1A]"
                >
                  Ảnh danh mục
                </label>
                <div className="mt-1.5 flex items-center gap-3">
                  <input
                    id="category-image-input"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleUploadImage}
                    className="text-xs text-[#6E665E] file:mr-3 file:rounded-full file:border file:border-[#E6DFD5] file:bg-[#F2ECE4] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#1E1C1A] hover:file:bg-[#E6DFD5]"
                  />
                  {uploading && (
                    <span className="text-xs text-[#6E665E]">
                      Đang tải lên…
                    </span>
                  )}
                </div>
                {imageUrl && (
                  <img
                    src={imageUrl}
                    alt="Xem trước ảnh danh mục"
                    width={64}
                    height={64}
                    className="mt-2 h-16 w-16 rounded-lg border border-[#E6DFD5] object-cover"
                  />
                )}
              </div>

              <div>
                <label
                  htmlFor="category-description"
                  className="block text-xs font-semibold text-[#1E1C1A]"
                >
                  Mô tả
                </label>
                <textarea
                  id="category-description"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={fieldClass}
                />
              </div>

              <div className="flex justify-end gap-2.5 border-t border-[#E6DFD5] pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className={`rounded-full border border-[#E6DFD5] bg-[#FAF8F5] px-4 py-2 text-xs font-semibold text-[#1E1C1A] transition-colors hover:bg-[#F2ECE4] ${focusRing}`}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting || uploading}
                  className={`rounded-full bg-[#C86D51] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#B35B40] disabled:opacity-50 ${focusRing}`}
                >
                  {submitting ? "Đang lưu…" : "Lưu danh mục"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa danh mục"
        description={`Bạn có chắc muốn xóa danh mục "${
          deleteTarget?.name || ""
        }"?`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />
    </div>
  );
}
