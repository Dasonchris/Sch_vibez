import React, { useState, useEffect } from "react";
import { User, Product, Business } from "../types";
import { ShoppingBag, Search, Plus, Filter, Smartphone, Landmark, Check, AlertTriangle, ShieldCheck, Trash2, X, Star } from "lucide-react";

interface MarketplaceProps {
  user: User;
  onNavigateToBilling: () => void;
}

export default function Marketplace({ user, onNavigateToBilling }: MarketplaceProps) {
  const [products, setProducts] = useState<(Product & { shopName: string; ownerEmail: string })[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Business Owner States
  const [businessProfile, setBusinessProfile] = useState<Business | null>(null);
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [showCreateShopModal, setShowCreateShopModal] = useState(false);

  // Shop setup forms
  const [shopName, setShopName] = useState("");
  const [shopDescription, setShopDescription] = useState("");

  // Product setup forms
  const [prodName, setProdName] = useState("");
  const [prodPrice, setProdPrice] = useState("");
  const [prodDesc, setProdDesc] = useState("");
  const [prodCategory, setProdCategory] = useState<"provisions" | "gadgets" | "accessories">("provisions");
  const [prodContact, setProdContact] = useState("");
  const [selectedPresetImage, setSelectedPresetImage] = useState("");

  const presetProductImages = {
    provisions: [
      "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=60", // provisions grocery
      "https://images.unsplash.com/photo-1515688594390-b649af70d282?w=500&auto=format&fit=crop&q=60"  // toilet accessories
    ],
    gadgets: [
      "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500&auto=format&fit=crop&q=60", // HP ProBook Laptop
      "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=500&auto=format&fit=crop&q=60"  // MiFi Router
    ],
    accessories: [
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&auto=format&fit=crop&q=60", // Backpack
      "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=500&auto=format&fit=crop&q=60"  // Books/accessories
    ]
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/marketplace/products");
      const data = await res.json();
      if (res.ok) setProducts(data.products);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchBusinessProfile = async () => {
    try {
      const res = await fetch(`/api/marketplace/business?email=${encodeURIComponent(user.email)}`);
      const data = await res.json();
      if (res.ok) setBusinessProfile(data.business);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProducts();
    if (user.role === "business") {
      fetchBusinessProfile();
    }
  }, [user.email, user.role]);

  const handleCreateShop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopName || !shopDescription) return;

    try {
      const res = await fetch("/api/marketplace/business/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ownerEmail: user.email,
          shopName,
          description: shopDescription
        })
      });
      if (res.ok) {
        setShowCreateShopModal(false);
        fetchBusinessProfile();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName || !prodPrice || !prodDesc || !prodContact) return;

    const fallbackImg = selectedPresetImage || (prodCategory === "gadgets" 
      ? "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500&auto=format&fit=crop&q=60" 
      : "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=60");

    try {
      const res = await fetch("/api/marketplace/products/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ownerEmail: user.email,
          name: prodName,
          price: prodPrice,
          description: prodDesc,
          image: fallbackImg,
          category: prodCategory,
          contact: prodContact
        })
      });
      if (res.ok) {
        setProdName("");
        setProdPrice("");
        setProdDesc("");
        setProdContact("");
        setSelectedPresetImage("");
        setShowAddProductModal(false);
        fetchBusinessProfile();
        fetchProducts();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      const res = await fetch(`/api/marketplace/products/${productId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ownerEmail: user.email })
      });
      if (res.ok) {
        fetchBusinessProfile();
        fetchProducts();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Filter products by search and category
  const filteredProducts = products.filter(prod => {
    const matchesCategory = activeCategory === "all" || prod.category === activeCategory;
    const matchesSearch = prod.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          prod.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          prod.shopName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="flex-1 bg-slate-50 min-h-screen">
      <header className="bg-white border-b border-slate-100 px-6 py-4 sticky top-0 z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">Campus Marketplace</h1>
          <p className="text-xs text-slate-500">Student provisions, gadgets, and school accessories trading hub</p>
        </div>

        {/* Business owners direct button to manage listings */}
        {user.role === "business" && (
          <div className="flex items-center gap-2">
            {!businessProfile ? (
              <button
                onClick={() => setShowCreateShopModal(true)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 shadow-sm"
              >
                Setup Business Shop
              </button>
            ) : (
              <button
                onClick={() => setShowAddProductModal(true)}
                disabled={businessProfile.paymentStatus !== "paid"}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 shadow-sm disabled:opacity-50 flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Upload Product</span>
              </button>
            )}
          </div>
        )}
      </header>

      <div className="max-w-6xl mx-auto p-6 space-y-6">
        {/* MERCHANT / SHOP OWNER MONITOR PANEL */}
        {user.role === "business" && businessProfile && (
          <div className="bg-white p-5 rounded-xl border border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-6 shadow-sm">
            {/* Payment Sub details */}
            <div className="border-r border-slate-100 pr-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">6-Month Shop Subscription</h3>
              {businessProfile.paymentStatus === "paid" ? (
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full border border-emerald-100">
                    <Check className="w-3.5 h-3.5" /> PAID & ACTIVE
                  </span>
                  <p className="text-xs text-slate-500 mt-2">
                    Expiry Date: <span className="font-semibold text-slate-700">{businessProfile.expiryDate ? new Date(businessProfile.expiryDate).toLocaleDateString() : 'N/A'}</span>
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-rose-50 text-rose-700 px-2.5 py-1 rounded-full border border-rose-100">
                    <AlertTriangle className="w-3.5 h-3.5" /> UNPAID GHC 400
                  </span>
                  <p className="text-[11px] text-slate-500 mt-2">
                    Pay GHC 400 subscription fee for 6 months hosting to list products on the student feed.
                  </p>
                  <button 
                    onClick={onNavigateToBilling}
                    className="mt-2 text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1"
                  >
                    Go pay now &rarr;
                  </button>
                </div>
              )}
            </div>

            {/* Verification Status */}
            <div className="border-r border-slate-100 pr-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Moderator Verification</h3>
              <div>
                {businessProfile.verificationStatus === "approved" && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full border border-emerald-100">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" /> SHOP VERIFIED
                  </span>
                )}
                {businessProfile.verificationStatus === "pending" && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-amber-50 text-amber-700 px-2.5 py-1 rounded-full border border-amber-100">
                    <Star className="w-4 h-4 text-amber-500" /> PENDING REVIEW
                  </span>
                )}
                {businessProfile.verificationStatus === "suspended" && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-rose-50 text-rose-700 px-2.5 py-1 rounded-full border border-rose-100">
                    SUSPENDED LISTING
                  </span>
                )}
                <p className="text-[11px] text-slate-500 mt-2.5">
                  Campus moderators manually verify all business owners to ensure only gadget and student provision trades occur.
                </p>
              </div>
            </div>

            {/* Quick Stats of Listings */}
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Shop Information</h3>
              <p className="text-sm font-bold text-slate-800 truncate">{businessProfile.shopName}</p>
              <p className="text-xs text-slate-500 truncate mt-1">{businessProfile.description}</p>
              <p className="text-xs font-semibold text-slate-600 mt-2">
                Active Listings: <span className="text-indigo-600 font-bold">{businessProfile.products.length} items</span>
              </p>
            </div>
          </div>
        )}

        {/* SHOP OWNER'S PRODUCTS INVENTORY LIST */}
        {user.role === "business" && businessProfile && businessProfile.products.length > 0 && (
          <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-slate-800">Your Shop Inventory ({businessProfile.products.length} items)</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {businessProfile.products.map((p) => (
                <div key={p.id} className="border border-slate-100 rounded-lg p-3 relative flex flex-col justify-between bg-slate-50/50">
                  <div className="aspect-square w-full rounded overflow-hidden bg-slate-100 mb-2">
                    <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-slate-900 truncate">{p.name}</h4>
                    <span className="text-xs font-bold text-indigo-600 block mt-1">GHC {p.price}</span>
                  </div>
                  <button
                    onClick={() => handleDeleteProduct(p.id)}
                    className="absolute top-2.5 right-2.5 bg-white/90 p-1.5 rounded-full shadow-sm text-rose-500 hover:text-rose-700 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* GENERAL BROWSE PORTAL */}
        <div className="space-y-5">
          {/* Controls: Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products, laptops, shops..."
                className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none"
              />
            </div>

            {/* Category tabs */}
            <div className="flex flex-wrap gap-2 shrink-0">
              {[
                { id: "all", label: "All Items" },
                { id: "provisions", label: "Provisions Pack" },
                { id: "gadgets", label: "Student Laptops / Gadgets" },
                { id: "accessories", label: "School Accessories" }
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition duration-150 ${
                    activeCategory === cat.id 
                      ? "bg-indigo-600 text-white shadow-sm" 
                      : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Grid list of catalog */}
          {filteredProducts.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-xl border border-slate-150">
              <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="font-bold text-slate-800 text-base">No products found</h3>
              <p className="text-xs text-slate-500 mt-1">Try adjusting your filters or search keywords.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredProducts.map((prod) => (
                <div key={prod.id} className="bg-white rounded-xl border border-slate-150 overflow-hidden shadow-sm hover:shadow-md transition duration-200 flex flex-col justify-between">
                  <div>
                    {/* Image block */}
                    <div className="aspect-video w-full bg-slate-100 overflow-hidden relative">
                      <img src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
                      <span className="absolute top-3 left-3 bg-slate-900/80 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider backdrop-blur-sm">
                        {prod.category}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="p-4 space-y-2">
                      <div className="flex justify-between items-start gap-2">
                        <h3 className="font-bold text-sm text-slate-900 line-clamp-1">{prod.name}</h3>
                        <span className="font-mono text-xs font-bold text-slate-500 uppercase shrink-0">GHC {prod.price}</span>
                      </div>
                      
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{prod.description}</p>
                      
                      <div className="pt-2 border-t border-slate-50 flex items-center justify-between text-[11px] text-slate-400">
                        <span className="font-semibold text-slate-600 truncate">🏪 {prod.shopName}</span>
                      </div>
                    </div>
                  </div>

                  {/* Seller Contacts */}
                  <div className="px-4 pb-4 shrink-0">
                    <a
                      href={`https://wa.me/${prod.contact.replace(/[^0-9]/g, "")}`}
                      target="_blank"
                      rel="referrer noopener"
                      className="w-full py-2 bg-slate-900 hover:bg-emerald-600 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition duration-200"
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>Contact Seller (WhatsApp)</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* CREATE SHOP MODAL (MERCHANT SETUP) */}
      {showCreateShopModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden border border-slate-100 shadow-2xl animate-in fade-in duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">Setup Business Profile</h3>
              <button onClick={() => setShowCreateShopModal(false)} className="text-slate-400">Close</button>
            </div>

            <form onSubmit={handleCreateShop} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Shop Name</label>
                <input
                  type="text"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder="e.g. Kofi's Tech Haven"
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Shop Description</label>
                <textarea
                  value={shopDescription}
                  onChange={(e) => setShopDescription(e.target.value)}
                  rows={3}
                  placeholder="Affordable student provision grocery box, accessories, gadget repairs, and same day hostel delivery."
                  required
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateShopModal(false)}
                  className="px-4 py-2 text-slate-500 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded"
                >
                  Create Shop
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* UPLOAD PRODUCT MODAL */}
      {showAddProductModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden border border-slate-100 shadow-2xl animate-in fade-in duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">Upload New Product</h3>
              <button onClick={() => setShowAddProductModal(false)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddProduct} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Product Name</label>
                <input
                  type="text"
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="HP Elitebook Laptop, Milo Provisions box..."
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Price (GHC)</label>
                  <input
                    type="number"
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    placeholder="150"
                    required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Category</label>
                  <select
                    value={prodCategory}
                    onChange={(e: any) => setProdCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                  >
                    <option value="provisions">Student Provisions</option>
                    <option value="gadgets">Laptops / Gadgets</option>
                    <option value="accessories">School Accessories</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Product Description</label>
                <textarea
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  rows={2}
                  placeholder="Provide parameters, memory, size, and packaging content details..."
                  required
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm animate-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">WhatsApp Contact Number</label>
                <input
                  type="text"
                  value={prodContact}
                  onChange={(e) => setProdContact(e.target.value)}
                  placeholder="e.g. +233 24 412 3456"
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                />
              </div>

              {/* Attach a product preset illustration preview */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Select Stock Preset Photo</label>
                <div className="flex gap-2">
                  {presetProductImages[prodCategory].map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedPresetImage(img)}
                      className={`relative w-20 h-12 rounded overflow-hidden border-2 ${
                        selectedPresetImage === img ? "border-indigo-600" : "border-transparent"
                      }`}
                    >
                      <img src={img} alt="stock preview" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddProductModal(false)}
                  className="px-4 py-2 text-slate-500 text-xs font-bold"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 text-white hover:bg-indigo-600 text-xs font-bold rounded"
                >
                  Publish Listing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
