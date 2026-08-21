"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "./Language";
import type { Artwork, SiteData } from "../content-data";

export type CartItem = { art: Artwork; size: string; frame: string; quantity: number };

function money(value: number) {
  return new Intl.NumberFormat("vi-VN").format(value) + "đ";
}

function ArtVisual({ art, compact = false }: { art: Artwork; compact?: boolean }) {
  if (art.imageUrl) return <img className="art-upload" src={art.imageUrl} alt={art.title} />;
  return (
    <div className={`artwork artwork-${art.palette} ${compact ? "compact" : ""}`} aria-label={art.title}>
      <span className="art-index">MH/{String(art.id).slice(-2).padStart(2, "0")}</span>
      <i /><b /><em />
    </div>
  );
}

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  setCart,
  siteData,
}: {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  siteData: SiteData;
}) {
  const { language, t } = useLanguage();
  const [customerName, setCustomerName] = useState("");
  const [customerContact, setCustomerContact] = useState("");
  const [checkingOut, setCheckingOut] = useState(false);

  // Sync cart with localStorage when it changes
  useEffect(() => {
    if (cart.length > 0 || localStorage.getItem("mh-cart")) {
      localStorage.setItem("mh-cart", JSON.stringify(cart));
    }
  }, [cart]);

  // Calculate dynamic price of a single item
  const getItemPrice = (item: CartItem) => {
    const basePrice = item.art.numericPrice;
    const sizeModifier = siteData.sizePrices?.find(s => s.size === item.size)?.delta || 0;
    const frameModifier = siteData.framePrices?.find(f => f.frame === item.frame)?.delta || 0;
    return basePrice + sizeModifier + frameModifier;
  };

  const total = cart.reduce((sum, item) => sum + getItemPrice(item) * item.quantity, 0);

  const sendOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerContact.trim()) {
      alert(t("Vui lòng điền tên và số điện thoại/Zalo để tiếp tục.", "Please enter your name and contact details to check out."));
      return;
    }

    setCheckingOut(true);
    try {
      const itemsPayload = cart.map(item => ({
        id: item.art.id,
        title: item.art.title,
        size: item.size,
        frame: item.frame,
        quantity: item.quantity,
        price: getItemPrice(item),
      }));

      // POST to database
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerContact: customerContact.trim(),
          totalPrice: total,
          items: itemsPayload,
        }),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Lỗi tạo đơn hàng");

      const orderIdStr = `MH-${String(result.orderId).padStart(4, "0")}`;

      // Create Zalo checkout message
      const lines = cart.map(
        (x, i) =>
          `${i + 1}. ${x.art.title} · ${x.size} · ${x.frame} · SL ${x.quantity} · ${money(getItemPrice(x) * x.quantity)}`
      );
      const text = `Xin chào ${siteData.designerName}!\n\nMình muốn đặt hàng qua website.\nMã đơn hàng: ${orderIdStr}\nTên khách hàng: ${customerName}\nSố điện thoại/Zalo: ${customerContact}\n\nChi tiết sản phẩm:\n${lines.join(
        "\n"
      )}\n\nTổng cộng: ${money(total)}\n\nNhờ studio liên hệ xác nhận đơn hàng giúp mình nhé!`;

      // Redirect to Zalo
      window.open(`https://zalo.me/${siteData.zalo}?text=${encodeURIComponent(text)}`, "_blank");

      // Clear cart
      setCart([]);
      localStorage.removeItem("mh-cart");
      setCustomerName("");
      setCustomerContact("");
      onClose();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Đã có lỗi xảy ra.");
    } finally {
      setCheckingOut(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="drawer-wrap" role="dialog" aria-modal="true" aria-label="Giỏ hàng">
      <button className="drawer-scrim" onClick={onClose} aria-label="Đóng" />
      <aside className="cart-drawer">
        <div className="drawer-top">
          <span>{t(`TÚI ĐỒ CỦA BẠN (${cart.length})`, `YOUR BAG (${cart.length})`)}</span>
          <button onClick={onClose}>{t("ĐÓNG ×", "CLOSE ×")}</button>
        </div>

        {cart.length === 0 ? (
          <div className="cart-empty">
            <span>○</span>
            <h3>{t("Túi đang trống.", "Bag is empty.")}</h3>
            <p>{t("Chọn một tác phẩm khiến bạn muốn nhìn lâu hơn.", "Pick a piece that makes you want to look longer.")}</p>
            <button onClick={onClose}>{t("KHÁM PHÁ ARCHIVE", "EXPLORE ARCHIVE")}</button>
          </div>
        ) : (
          <>
            <div className="cart-items" style={{ flex: 1, overflowY: "auto" }}>
              {cart.map((item, i) => (
                <div className="cart-item" key={`${item.art.id}-${item.size}-${item.frame}`}>
                  <div>
                    <ArtVisual art={item.art} compact />
                  </div>
                  <section>
                    <h3>{item.art.title}</h3>
                    <p>
                      {item.size} · {item.frame}
                    </p>
                    <div className="quantity">
                      <button
                        onClick={() =>
                          setCart(v =>
                            v.map((x, n) => (n === i ? { ...x, quantity: Math.max(1, x.quantity - 1) } : x))
                          )
                        }
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        onClick={() =>
                          setCart(v => v.map((x, n) => (n === i ? { ...x, quantity: x.quantity + 1 } : x)))
                        }
                      >
                        ＋
                      </button>
                    </div>
                  </section>
                  <aside>
                    <strong>{money(getItemPrice(item) * item.quantity)}</strong>
                    <button onClick={() => setCart(v => v.filter((_, n) => n !== i))}>REMOVE</button>
                  </aside>
                </div>
              ))}
            </div>

            <div className="cart-summary" style={{ borderTop: "1px solid var(--line)" }}>
              <div style={{ marginBottom: 15 }}>
                <span>{t("Tạm tính", "Subtotal")}</span>
                <strong>{money(total)}</strong>
              </div>

              <form onSubmit={sendOrder} className="checkout-inputs" style={{ display: "grid", gap: 10, marginBottom: 15 }}>
                <input
                  type="text"
                  required
                  placeholder={t("Họ tên của bạn *", "Your full name *")}
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px",
                    background: "rgba(255,255,255,0.08)",
                    border: "1px solid rgba(255,255,255,0.2)",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                />
                <input
                  type="text"
                  required
                  placeholder={t("Số điện thoại / Zalo liên hệ *", "Phone / Zalo contact *")}
                  value={customerContact}
                  onChange={e => setCustomerContact(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px",
                    background: "rgba(255,255,255,0.08)",
                    border: "1px solid rgba(255,255,255,0.2)",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                />

                <button
                  type="submit"
                  disabled={checkingOut}
                  style={{
                    width: "100%",
                    border: 0,
                    background: "var(--accent)",
                    color: "var(--black)",
                    padding: "15px",
                    fontSize: "10px",
                    fontWeight: 900,
                    letterSpacing: ".12em",
                    display: "flex",
                    justifyContent: "space-between",
                    marginTop: 10,
                    cursor: checkingOut ? "not-allowed" : "pointer",
                  }}
                >
                  <span>{checkingOut ? t("ĐANG GỬI...", "CREATING ORDER...") : t("GỬI YÊU CẦU QUA ZALO", "SEND REQUEST VIA ZALO")}</span>
                  <span>↗</span>
                </button>
              </form>
              <small style={{ color: "#888", display: "block", textAlign: "center", fontSize: "9px" }}>
                {t("Đơn hàng sẽ được tạo và xác nhận 1:1 với designer qua Zalo.", "Order will be created and confirmed 1:1 via Zalo.")}
              </small>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
