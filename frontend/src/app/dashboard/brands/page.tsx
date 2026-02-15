"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import toast from "react-hot-toast";
import { Heart, ExternalLink } from "lucide-react";

interface Brand {
  id: string;
  name: string;
  logoUrl: string | null;
  brandLink: string | null;
  termsStory: string | null;
  termsPost: string | null;
  termsReel: string | null;
  cashbackProcess: string | null;
}

export default function BrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [selected, setSelected] = useState<Brand | null>(null);
  const [interested, setInterested] = useState<Record<string, boolean>>({});

  useEffect(() => {
    api.get("/brands").then((res) => setBrands(res.data.data));
  }, []);

  const toggleInterest = async (brandId: string) => {
    try {
      const { data } = await api.post(`/brands/${brandId}/interest`);
      setInterested((prev) => ({ ...prev, [brandId]: data.data.interested }));
      toast.success(data.data.interested ? "Marked as interested" : "Removed interest");
    } catch {
      toast.error("Failed to update interest");
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Brands</h2>

      {brands.length === 0 ? (
        <p className="text-gray-500">No brands available yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {brands.map((brand) => (
            <div
              key={brand.id}
              className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition cursor-pointer"
              onClick={() => setSelected(brand)}
            >
              <div className="h-32 bg-gray-100 flex items-center justify-center">
                {brand.logoUrl ? (
                  <img src={brand.logoUrl} alt={brand.name} className="h-20 object-contain" />
                ) : (
                  <span className="text-3xl font-bold text-gray-300">
                    {brand.name.charAt(0)}
                  </span>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-lg">{brand.name}</h3>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleInterest(brand.id);
                    }}
                    className="p-1.5 rounded-full hover:bg-red-50 transition"
                  >
                    <Heart
                      size={20}
                      className={interested[brand.id] ? "fill-red-500 text-red-500" : "text-gray-400"}
                    />
                  </button>
                </div>
                {brand.cashbackProcess && (
                  <p className="text-sm text-gray-500 mt-2 line-clamp-2">{brand.cashbackProcess}</p>
                )}
                {brand.brandLink && (
                  <a
                    href={brand.brandLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="mt-3 flex items-center justify-center gap-2 w-full bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition text-sm font-medium"
                  >
                    Visit Website
                    <ExternalLink size={16} />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Brand detail modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full max-h-[80vh] overflow-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">{selected.name}</h3>
              <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
            </div>
            {selected.brandLink && (
              <a
                href={selected.brandLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mb-4 flex items-center justify-center gap-2 w-full bg-primary-600 text-white px-4 py-3 rounded-lg hover:bg-primary-700 transition font-medium"
              >
                Visit Brand Website
                <ExternalLink size={18} />
              </a>
            )}
            {selected.cashbackProcess && (
              <div className="mb-4">
                <h4 className="font-medium text-sm text-gray-500 mb-1">Cashback Process</h4>
                <p className="text-sm">{selected.cashbackProcess}</p>
              </div>
            )}
            {selected.termsStory && (
              <div className="mb-3">
                <h4 className="font-medium text-sm text-gray-500 mb-1">Story Terms</h4>
                <p className="text-sm">{selected.termsStory}</p>
              </div>
            )}
            {selected.termsPost && (
              <div className="mb-3">
                <h4 className="font-medium text-sm text-gray-500 mb-1">Post Terms</h4>
                <p className="text-sm">{selected.termsPost}</p>
              </div>
            )}
            {selected.termsReel && (
              <div className="mb-3">
                <h4 className="font-medium text-sm text-gray-500 mb-1">Reel Terms</h4>
                <p className="text-sm">{selected.termsReel}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
