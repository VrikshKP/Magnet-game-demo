"use client";

import { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import Image from "next/image";

type Coupon = {
  id: number;
  brand: string;
  discount: string;
  description: string;
  cost: number;
  brandUrl: string;
  productImage: string;
  category: string;
};

type RedeemedCoupon = Coupon & {
  code: string;
  redeemedAt: string;
};

const coupons: Coupon[] = [
  {
    id: 1,
    brand: "boAt",
    discount: "15% OFF",
    description: "On all audio products & headphones",
    cost: 150,
    brandUrl: "https://www.boat-lifestyle.com/",
    productImage: "/products/boat.jpeg",
    category: "Electronics",
  },
  {
    id: 2,
    brand: "Portronics",
    discount: "20% OFF",
    description: "On tech accessories & gadgets",
    cost: 120,
    brandUrl: "https://portronics.com/",
    productImage: "/products/portronics.jpeg",
    category: "Electronics",
  },
  {
    id: 3,
    brand: "Zepto",
    discount: "₹100 OFF",
    description: "On grocery orders above ₹500",
    cost: 80,
    brandUrl: "https://www.zeptonow.com/",
    productImage: "/products/zepto.jpeg",
    category: "Grocery",
  },
  {
    id: 4,
    brand: "Swiggy",
    discount: "₹150 OFF",
    description: "On food orders above ₹300",
    cost: 100,
    brandUrl: "https://www.swiggy.com/",
    productImage: "/products/swiggy.jpg",
    category: "Food Delivery",
  },
  {
    id: 5,
    brand: "BellaVita",
    discount: "25% OFF",
    description: "On luxury perfumes & fragrances",
    cost: 200,
    brandUrl: "https://bellavitaorganic.com/",
    productImage: "/products/bellavita.jpeg",
    category: "Beauty",
  },
  {
    id: 6,
    brand: "Frido",
    discount: "30% OFF",
    description: "On car comfort accessories",
    cost: 180,
    brandUrl: "https://www.frido.in/",
    productImage: "/products/frido.jpeg",
    category: "Auto Accessories",
  },
];

export default function StorePage() {
  const [totalCoins, setTotalCoins] = useState(0);
  const [redeemedCoupons, setRedeemedCoupons] = useState<RedeemedCoupon[]>([]);
  const [selectedTab, setSelectedTab] = useState<"available" | "redeemed">("available");
  const [showModal, setShowModal] = useState(false);
  const [modalCoupon, setModalCoupon] = useState<RedeemedCoupon | null>(null);

  useEffect(() => {
    const savedTotalCoins = localStorage.getItem("snakeTotalCoins");
    const savedRedeemed = localStorage.getItem("redeemedCoupons");
    
    if (savedTotalCoins) {
      setTotalCoins(parseInt(savedTotalCoins));
    } else {
      // Preload with 500 coins for new users
      setTotalCoins(500);
      localStorage.setItem("snakeTotalCoins", "500");
    }
    if (savedRedeemed) {
      setRedeemedCoupons(JSON.parse(savedRedeemed));
    }
  }, []);

  const generateCouponCode = (brand: string): string => {
    const prefix = brand.substring(0, 3).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${prefix}${random}`;
  };

  const triggerConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#FFD700", "#FFA500", "#814AC8", "#10B981"],
    });
  };

  const redeemCoupon = (coupon: Coupon) => {
    if (totalCoins >= coupon.cost) {
      const newTotal = totalCoins - coupon.cost;
      const couponCode = generateCouponCode(coupon.brand);
      
      const redeemedCoupon: RedeemedCoupon = {
        ...coupon,
        code: couponCode,
        redeemedAt: new Date().toISOString(),
      };

      const updatedRedeemed = [...redeemedCoupons, redeemedCoupon];
      
      setTotalCoins(newTotal);
      setRedeemedCoupons(updatedRedeemed);
      
      localStorage.setItem("snakeTotalCoins", newTotal.toString());
      localStorage.setItem("redeemedCoupons", JSON.stringify(updatedRedeemed));
      
      triggerConfetti();
      setModalCoupon(redeemedCoupon);
      setShowModal(true);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setModalCoupon(null);
  };

  const openBrandWebsite = (url: string, code: string) => {
    navigator.clipboard.writeText(code);
    window.open(url, "_blank");
  };

  return (
    <div className="min-h-screen bg-[#000000] pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-[#000000] backdrop-blur-md border-b border-[#222222]">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">Coupon Store</h1>
              <p className="text-xs text-gray-500 mt-1">Redeem exclusive deals</p>
            </div>
            <div className="flex items-center gap-2 bg-[#0D0D0D] px-4 py-3 rounded-xl border border-[#222222]">
              <span className="text-2xl">🪙</span>
              <div className="text-left">
                <p className="text-xs text-gray-500">Your Balance</p>
                <p className="text-xl font-bold text-amber-400">{totalCoins}</p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mt-4">
            <button
              onClick={() => setSelectedTab("available")}
              className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all ${
                selectedTab === "available"
                  ? "bg-[#814AC8] text-white shadow-lg shadow-[#814AC8]/30"
                  : "bg-[#0D0D0D] text-gray-400 hover:text-gray-200 border border-[#222222]"
              }`}
            >
              Marketplace ({coupons.length})
            </button>
            <button
              onClick={() => setSelectedTab("redeemed")}
              className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all ${
                selectedTab === "redeemed"
                  ? "bg-[#814AC8] text-white shadow-lg shadow-[#814AC8]/30"
                  : "bg-[#0D0D0D] text-gray-400 hover:text-gray-200 border border-[#222222]"
              }`}
            >
              My Coupons ({redeemedCoupons.length})
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-6 pb-8">
        {selectedTab === "available" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {coupons.map((coupon) => {
              const canAfford = totalCoins >= coupon.cost;
              return (
                <div
                  key={coupon.id}
                  className={`bg-[#0D0D0D] rounded-2xl border border-[#222222] overflow-hidden transition-all hover:border-[#814AC8] ${
                    !canAfford ? "opacity-50" : ""
                  }`}
                >
                  {/* Product Image Hero Section */}
                  <div className="relative h-40 bg-gradient-to-br from-[#814AC8]/20 to-[#814AC8]/5 flex items-center justify-center overflow-hidden">
                    <Image
                      src={coupon.productImage}
                      alt={coupon.brand}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                    {/* Category Badge */}
                    <div className="absolute top-3 left-3 bg-[#000000]/80 backdrop-blur-sm px-3 py-1 rounded-full border border-[#222222]">
                      <p className="text-xs font-medium text-gray-300">{coupon.category}</p>
                    </div>
                    {/* Discount Badge */}
                    <div className="absolute top-3 right-3 bg-[#814AC8] px-3 py-1 rounded-full shadow-lg shadow-[#814AC8]/50">
                      <p className="text-sm font-bold text-white">{coupon.discount}</p>
                    </div>
                  </div>

                  {/* Content Section */}
                  <div className="p-4">
                    <h3 className="text-xl font-bold text-white mb-1">{coupon.brand}</h3>
                    <p className="text-sm text-gray-400 mb-4">{coupon.description}</p>

                    {/* Price and Action */}
                    <div className="flex items-center justify-between pt-3 border-t border-[#222222]">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">🪙</span>
                        <div>
                          <p className="text-xs text-gray-500">Price</p>
                          <p className="text-lg font-bold text-amber-400">{coupon.cost}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => redeemCoupon(coupon)}
                        disabled={!canAfford}
                        className={`px-6 py-2.5 rounded-xl font-semibold transition-all ${
                          canAfford
                            ? "bg-[#814AC8] hover:bg-[#9D5FE0] text-white shadow-lg shadow-[#814AC8]/30"
                            : "bg-[#222222] text-gray-600 cursor-not-allowed"
                        }`}
                      >
                        {canAfford ? "Redeem" : "Locked"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4">
            {redeemedCoupons.length === 0 ? (
              <div className="text-center py-16 bg-[#0D0D0D] rounded-2xl border border-[#222222]">
                <div className="text-6xl mb-4">🎫</div>
                <p className="text-gray-400 text-lg font-semibold">No coupons yet</p>
                <p className="text-gray-600 text-sm mt-2">
                  Play games to earn coins and unlock deals!
                </p>
              </div>
            ) : (
              redeemedCoupons.map((coupon, index) => (
                <div
                  key={index}
                  className="bg-[#0D0D0D] rounded-2xl border border-[#222222] overflow-hidden"
                >
                  <div className="flex flex-col sm:flex-row">
                    {/* Product Image */}
                    <div className="sm:w-40 h-32 sm:h-auto bg-gradient-to-br from-[#814AC8]/20 to-[#814AC8]/5 flex items-center justify-center flex-shrink-0 relative overflow-hidden">
                      <Image
                        src={coupon.productImage}
                        alt={coupon.brand}
                        fill
                        className="object-cover"
                        sizes="160px"
                      />
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1 p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="text-xl font-bold text-white mb-1">{coupon.brand}</h3>
                          <p className="text-xs text-gray-500">
                            Redeemed on {new Date(coupon.redeemedAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="bg-[#814AC8] px-3 py-1 rounded-full">
                          <p className="text-sm font-bold text-white">{coupon.discount}</p>
                        </div>
                      </div>

                      <div className="bg-[#000000] rounded-xl p-4 mb-3 border border-[#222222]">
                        <p className="text-xs text-gray-500 mb-1">Coupon Code</p>
                        <p className="text-2xl font-mono font-bold text-amber-400 tracking-wider">
                          {coupon.code}
                        </p>
                      </div>

                      <button
                        onClick={() => openBrandWebsite(coupon.brandUrl, coupon.code)}
                        className="w-full py-3 bg-[#814AC8] hover:bg-[#9D5FE0] text-white font-semibold rounded-xl transition-all shadow-lg shadow-[#814AC8]/30"
                      >
                        Copy & Visit {coupon.brand} →
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Redemption Success Modal */}
      {showModal && modalCoupon && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#0D0D0D] rounded-2xl max-w-md w-full border-2 border-[#814AC8] shadow-2xl shadow-[#814AC8]/50">
            <div className="p-6 text-center">
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-3xl font-bold text-white mb-2">
                Coupon Unlocked!
              </h2>
              <p className="text-gray-400 mb-6">
                Your {modalCoupon.brand} coupon is ready to use
              </p>

              <div className="bg-[#000000] rounded-xl p-6 mb-6 border border-[#222222]">
                <div className="relative w-full h-32 mb-4 rounded-lg overflow-hidden">
                  <Image
                    src={modalCoupon.productImage}
                    alt={modalCoupon.brand}
                    fill
                    className="object-cover"
                    sizes="400px"
                  />
                </div>
                <p className="text-sm text-gray-500 mb-2">Your Coupon Code</p>
                <p className="text-3xl font-mono font-bold text-amber-400 tracking-wider mb-4">
                  {modalCoupon.code}
                </p>
                <div className="bg-[#814AC8] px-4 py-2 rounded-full inline-block mb-2">
                  <p className="text-lg text-white font-semibold">
                    {modalCoupon.discount}
                  </p>
                </div>
                <p className="text-sm text-gray-400 mt-2">
                  {modalCoupon.description}
                </p>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => {
                    openBrandWebsite(modalCoupon.brandUrl, modalCoupon.code);
                    closeModal();
                  }}
                  className="w-full py-3 bg-[#814AC8] hover:bg-[#9D5FE0] text-white font-semibold rounded-xl transition-all shadow-lg shadow-[#814AC8]/30"
                >
                  Copy Code & Visit {modalCoupon.brand} →
                </button>
                <button
                  onClick={closeModal}
                  className="w-full py-3 bg-[#222222] hover:bg-[#333333] text-gray-300 font-semibold rounded-xl transition-colors border border-[#222222]"
                >
                  View in My Coupons
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
