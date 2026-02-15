"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import toast from "react-hot-toast";

interface Brand {
  id: string;
  name: string;
  logoUrl: string | null;
  brandLink: string | null;
  termsStory: string | null;
  termsPost: string | null;
  termsReel: string | null;
  cashbackProcess: string | null;
  isActive: boolean;
}

const emptyForm = { name: "", brandLink: "", termsStory: "", termsPost: "", termsReel: "", cashbackProcess: "" };

export default function AdminBrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Brand | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [logo, setLogo] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchBrands = () => {
    api.get("/admin/brands").then((r) => setBrands(r.data.data));
  };

  useEffect(() => { fetchBrands(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setLogo(null);
    setShowForm(true);
  };

  const openEdit = (b: Brand) => {
    setEditing(b);
    setForm({
      name: b.name,
      brandLink: b.brandLink || "",
      termsStory: b.termsStory || "",
      termsPost: b.termsPost || "",
      termsReel: b.termsReel || "",
      cashbackProcess: b.cashbackProcess || "",
    });
    setLogo(null);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("name", form.name);
      if (form.brandLink) fd.append("brandLink", form.brandLink);
      if (form.termsStory) fd.append("termsStory", form.termsStory);
      if (form.termsPost) fd.append("termsPost", form.termsPost);
      if (form.termsReel) fd.append("termsReel", form.termsReel);
      if (form.cashbackProcess) fd.append("cashbackProcess", form.cashbackProcess);
      if (logo) fd.append("logo", logo);

      if (editing) {
        await api.put(`/admin/brands/${editing.id}`, fd, { headers: { "Content-Type": "multipart/form-data" } });
        toast.success("Brand updated");
      } else {
        await api.post("/admin/brands", fd, { headers: { "Content-Type": "multipart/form-data" } });
        toast.success("Brand created");
      }
      setShowForm(false);
      fetchBrands();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed");
    } finally {
      setSaving(false);
    }
  };

  const deactivate = async (id: string) => {
    if (!confirm("Deactivate this brand?")) return;
    try {
      await api.delete(`/admin/brands/${id}`);
      toast.success("Brand deactivated");
      fetchBrands();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Brand Management</h2>
        <button onClick={openCreate} className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 text-sm transition">
          + Add Brand
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {brands.map((b) => (
          <div key={b.id} className={`bg-white rounded-xl shadow-sm p-5 ${!b.isActive ? "opacity-50" : ""}`}>
            <div className="flex items-center gap-3 mb-3">
              {b.logoUrl ? (
                <img src={b.logoUrl} alt={b.name} className="w-10 h-10 rounded-lg object-contain bg-gray-100" />
              ) : (
                <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 font-bold">
                  {b.name.charAt(0)}
                </div>
              )}
              <div>
                <h3 className="font-semibold">{b.name}</h3>
                <span className={`text-xs ${b.isActive ? "text-green-600" : "text-red-500"}`}>
                  {b.isActive ? "Active" : "Deactivated"}
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => openEdit(b)} className="px-3 py-1 bg-gray-100 rounded text-xs hover:bg-gray-200">Edit</button>
              {b.isActive && (
                <button onClick={() => deactivate(b.id)} className="px-3 py-1 bg-red-50 text-red-600 rounded text-xs hover:bg-red-100">
                  Deactivate
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Create/Edit form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full max-h-[85vh] overflow-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">{editing ? "Edit Brand" : "Add Brand"}</h3>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Brand Name</label>
                <input type="text" required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} className="w-full border rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Brand Website URL</label>
                <input type="url" placeholder="https://example.com" value={form.brandLink} onChange={(e) => setForm((p) => ({ ...p, brandLink: e.target.value }))} className="w-full border rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Logo</label>
                <input type="file" accept=".jpg,.jpeg,.png" onChange={(e) => setLogo(e.target.files?.[0] || null)} className="w-full border rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Cashback Process</label>
                <textarea value={form.cashbackProcess} onChange={(e) => setForm((p) => ({ ...p, cashbackProcess: e.target.value }))} className="w-full border rounded-lg px-3 py-2 h-20" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Story Terms</label>
                <textarea value={form.termsStory} onChange={(e) => setForm((p) => ({ ...p, termsStory: e.target.value }))} className="w-full border rounded-lg px-3 py-2 h-16" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Post Terms</label>
                <textarea value={form.termsPost} onChange={(e) => setForm((p) => ({ ...p, termsPost: e.target.value }))} className="w-full border rounded-lg px-3 py-2 h-16" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Reel Terms</label>
                <textarea value={form.termsReel} onChange={(e) => setForm((p) => ({ ...p, termsReel: e.target.value }))} className="w-full border rounded-lg px-3 py-2 h-16" />
              </div>
              <button type="submit" disabled={saving} className="w-full bg-primary-600 text-white py-2.5 rounded-lg hover:bg-primary-700 disabled:opacity-50 transition">
                {saving ? "Saving..." : editing ? "Update Brand" : "Create Brand"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
