"use client";

import { useEffect, useRef, useState } from "react";

export default function HomePage() {
  const [user, setUser] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [product, setProduct] = useState("");
  const [price, setPrice] = useState("");
  const [benefits, setBenefits] = useState("");
  const [platform, setPlatform] = useState("Facebook");
  const [ads, setAds] = useState<string[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [imagePrompt, setImagePrompt] = useState("");
  const [limitReached, setLimitReached] = useState(false);

  const adRef = useRef<HTMLDivElement>(null);

  /* ---------- LOAD USER + HISTORY ---------- */
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    const savedHistory = localStorage.getItem("adHistory");

    if (savedUser) setUser(savedUser);
    if (savedHistory) setHistory(JSON.parse(savedHistory));
  }, []);

  /* ---------- SAVE HISTORY ---------- */
  const saveHistory = (newAds: string[]) => {
    const updated = [...newAds, ...history];
    setHistory(updated);
    localStorage.setItem("adHistory", JSON.stringify(updated));
  };

  /* ---------- LOGIN ---------- */
  const login = () => {
    if (!username) return;
    localStorage.setItem("user", username);
    setUser(username);
  };

  const logout = () => {
    localStorage.clear();
    location.reload();
  };

  /* ---------- GENERATE ADS ---------- */
  const generateAds = () => {
    if (history.length >= 6) {
      setLimitReached(true);
      return;
    }

    const benefitList = benefits.split(",").map(b => b.trim());

    const variations = [
      `🔥 ${product} — ONLY ${price}\n\n✔ ${benefitList.join(
        "\n✔ "
      )}\n\nOrder today.\n\n#electroaccesshub #ElectronicsAccessoriesHub #TechDeals`,

      `Upgrade your lifestyle 💡\n\n${product}\n💰 ${price}\n✨ ${
        benefitList[0]
      }\n\nShop smart today.\n\n#electroaccesshub #ElectronicsAccessoriesHub`,

      `Trending now 🚀\n\n${product}\n${price}\n\nWhy customers love it:\n• ${
        benefitList[1] || benefitList[0]
      }\n\nBuy online today.\n\n#electroaccesshub #GadgetStore`,
    ];

    setAds(variations);
    saveHistory(variations);

    setImagePrompt(
      `Professional product photo of ${product}, clean white background, studio lighting, e-commerce style, high resolution`
    );
  };

  /* ---------- COPY ---------- */
  const copyText = (text: string) => {
    navigator.clipboard.writeText(text);
    alert("Copied");
  };

  /* ---------- DOWNLOAD AS IMAGE ---------- */
  const downloadImage = async (text: string) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1080;

    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#000000";
    ctx.font = "28px Arial";

    const lines = text.split("\n");
    let y = 100;

    lines.forEach(line => {
      ctx.fillText(line, 60, y);
      y += 40;
    });

    const link = document.createElement("a");
    link.download = "ad.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  /* ---------- UI ---------- */
  if (!user) {
    return (
      <main style={{ padding: 40 }}>
        <h2>Login</h2>
        <input
          placeholder="Enter username"
          value={username}
          onChange={e => setUsername(e.target.value)}
        />
        <button onClick={login}>Continue</button>
      </main>
    );
  }

  return (
    <main style={{ padding: 20, maxWidth: 900, margin: "auto" }}>
      <header style={{ display: "flex", justifyContent: "space-between" }}>
        <h1>ElectroAccessHub Ad Creator</h1>
        <button onClick={logout}>Logout</button>
      </header>

      {limitReached && (
        <div style={{ background: "#ffe5e5", padding: 10, marginTop: 10 }}>
          Free plan limit reached. Upgrade coming soon 🚀
        </div>
      )}

      <div style={{ display: "grid", gap: 10, marginTop: 20 }}>
        <input placeholder="Product name" onChange={e => setProduct(e.target.value)} />
        <input placeholder="Price (R)" onChange={e => setPrice(e.target.value)} />
        <textarea
          placeholder="Benefits (comma separated)"
          onChange={e => setBenefits(e.target.value)}
        />
        <select onChange={e => setPlatform(e.target.value)}>
          <option>Facebook</option>
          <option>Instagram</option>
          <option>TikTok</option>
        </select>
        <button onClick={generateAds}>Generate Ads</button>
      </div>

      {/* ADS */}
      {ads.map((ad, i) => (
        <div
          key={i}
          style={{
            background: "#f5f5f5",
            padding: 15,
            marginTop: 15,
            borderRadius: 8,
            color: "#000",
          }}
        >
          <pre style={{ whiteSpace: "pre-wrap", color: "#000" }}>{ad}</pre>

          <button onClick={() => copyText(ad)}>Copy</button>
          <button onClick={() => downloadImage(ad)}>Download Image</button>
        </div>
      ))}

      {/* IMAGE PROMPT */}
      {imagePrompt && (
        <section style={{ marginTop: 30 }}>
          <h3>Image Prompt</h3>
          <p>{imagePrompt}</p>
          <button onClick={() => copyText(imagePrompt)}>Copy Prompt</button>
        </section>
      )}

      {/* HISTORY */}
      {history.length > 0 && (
        <section style={{ marginTop: 40 }}>
          <h3>Ad History</h3>
          {history.map((h, i) => (
            <div key={i} style={{ fontSize: 12, marginBottom: 6 }}>
              {h.slice(0, 60)}...
            </div>
          ))}
        </section>
      )}
    </main>
  );
}
