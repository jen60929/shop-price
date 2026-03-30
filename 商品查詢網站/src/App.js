import { useState, useCallback, useEffect } from "react";

const SHEET_ID = "1-IeTnFYPKDUzpeAgQ93-LVsBF5QmKORvy3QQjMyzGnA";

const DEMO_DATA = [
  { id: 1, name: "美式咖啡", spec: "大杯", category: "飲料", price: 65, unit: "杯" },
  { id: 2, name: "拿鐵咖啡", spec: "中杯", category: "飲料", price: 85, unit: "杯" },
  { id: 3, name: "牛角麵包", spec: "原味", category: "食品", price: 45, unit: "個" },
  { id: 4, name: "礦泉水", spec: "500ml", category: "飲料", price: 20, unit: "瓶" },
];

const COLOR_MAP = { 食品: "#e67e22", 飲料: "#2980b9", 日用品: "#27ae60", 電子產品: "#8e44ad", 服飾: "#e91e8c", 其他: "#7f8c8d" };
const getCatColor = (cat) => COLOR_MAP[cat] || "#95a5a6";

function parseCSV(text) {
  const lines = text.replace(/^\uFEFF/, "").split("\n").filter(l => l.trim());
  if (lines.length === 0) throw new Error("檔案內容為空");
  const firstCols = lines[0].split(",").map(c => c.trim().replace(/"/g, ""));
  const isHeader = isNaN(Number(firstCols[3]));
  const start = isHeader ? 1 : 0;
  const items = [];
  for (let i = start; i < lines.length; i++) {
    const cols = lines[i].split(",").map(c => c.trim().replace(/"/g, ""));
    if (!cols[0]) continue;
    items.push({ id: i, name: cols[0] || "", spec: cols[1] || "", category: cols[2] || "其他", price: Number(cols[3]) || 0, unit: cols[4] || "個" });
  }
  if (items.length === 0) throw new Error("找不到有效資料");
  return items;
}

export default function App() {
  const [products, setProducts] = useState(DEMO_DATA);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("全部");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [lastSync, setLastSync] = useState(null);
  const [usingDemo, setUsingDemo] = useState(true);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchSheet = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=0`);
      if (!res.ok) throw new Error("無法讀取試算表");
      const text = await res.text();
      const items = parseCSV(text);
      setProducts(items);
      setCategory("全部");
      setUsingDemo(false);
      setLastSync(new Date());
      showToast(`同步成功，共 ${items.length} 筆商品`);
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchSheet(); }, [fetchSheet]);

  const categories = ["全部", ...Array.from(new Set(products.map(p => p.category))).filter(Boolean)];
  const filtered = products.filter(p => {
    const matchCat = category === "全部" || p.category === category;
    const matchSearch = p.name.includes(search) || p.spec.includes(search) || p.category.includes(search);
    return matchCat && matchSearch;
  });

  return (
    <div style={{ minHeight: "100vh", background: "#f5f0e8", fontFamily: "'Noto Serif TC', Georgia, serif", color: "#1a1a1a" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@400;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .btn { cursor: pointer; border: none; border-radius: 8px; font-family: inherit; font-size: 14px; transition: all 0.18s; }
        .btn:hover { opacity: 0.85; transform: translateY(-1px); }
        .btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
        .card { background: #fff; border-radius: 14px; box-shadow: 0 2px 16px rgba(0,0,0,0.07); }
        input { font-family: inherit; outline: none; }
        .form-input { width: 100%; padding: 10px 14px; border: 1.5px solid #e0d8cc; border-radius: 8px; font-size: 14px; background: #faf8f4; transition: border 0.15s; }
        .form-input:focus { border-color: #c8a97e; background: #fff; }
        .cat-btn { padding: 6px 16px; border-radius: 20px; border: 1.5px solid #e0d8cc; background: transparent; cursor: pointer; font-family: inherit; font-size: 13px; transition: all 0.15s; color: #555; }
        .cat-btn.active { background: #c8a97e; border-color: #c8a97e; color: #fff; font-weight: 600; }
        .cat-btn:hover:not(.active) { background: #f0ebe0; }
        .tag { display: inline-block; padding: 2px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; }
        .row-hover:hover { background: #faf7f2 !important; }
        .toast { position: fixed; bottom: 28px; left: 50%; transform: translateX(-50%); padding: 12px 28px; border-radius: 30px; font-size: 14px; font-weight: 600; z-index: 999; animation: toastIn 0.25s; white-space: nowrap; box-shadow: 0 4px 20px rgba(0,0,0,0.15); }
        @keyframes toastIn { from { opacity: 0; transform: translateX(-50%) translateY(12px) } to { opacity: 1; transform: translateX(-50%) translateY(0) } }
        @keyframes spin { to { transform: rotate(360deg) } }
        .spin { animation: spin 0.8s linear infinite; display: inline-block; }
        .spec-badge { display: inline-block; padding: 1px 8px; border-radius: 4px; font-size: 12px; background: #f0ebe0; color: #888; margin-left: 8px; font-weight: 400; vertical-align: middle; }
      `}</style>

      <div style={{ background: "#1a1a1a", color: "#f5f0e8", padding: "0 24px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 62 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 22 }}>🏪</span>
            <span style={{ fontSize: 18, fontWeight: 700, letterSpacing: 2 }}>商品價格查詢</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {lastSync && <span style={{ fontSize: 12, color: "#c8a97e" }}>更新：{lastSync.toLocaleTimeString("zh-TW")}</span>}
            <button className="btn" onClick={fetchSheet} disabled={loading}
              style={{ background: "#ffffff22", color: "#f5f0e8", padding: "7px 14px", fontSize: 13, border: "1px solid #ffffff33" }}>
              {loading ? <span className="spin">⟳</span> : "⟳ 同步"}
            </button>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "24px 16px" }}>
        <div className="card" style={{ padding: "12px 18px", marginBottom: 16, display: "flex", alignItems: "center", gap: 10 }}>
          <span>📊</span>
          <span style={{ fontSize: 13, color: "#666" }}>資料來源：Google 試算表（自動同步）</span>
          {loading && <span style={{ fontSize: 13, color: "#c8a97e", marginLeft: "auto" }}><span className="spin">⟳</span> 同步中...</span>}
          {!loading && !usingDemo && <span style={{ fontSize: 13, color: "#27ae60", marginLeft: "auto" }}>✅ 已載入 {products.length} 筆</span>}
          {!loading && usingDemo && <span style={{ fontSize: 13, color: "#e67e22", marginLeft: "auto" }}>⚠️ 示範資料</span>}
        </div>

        <div className="card" style={{ padding: "14px 16px", marginBottom: 14 }}>
          <div style={{ position: "relative" }}>
            <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 16 }}>🔍</span>
            <input className="form-input" style={{ paddingLeft: 38, fontSize: 16 }} placeholder="搜尋商品名稱、規格..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
          {categories.map(c => (
            <button key={c} className={`cat-btn${category === c ? " active" : ""}`} onClick={() => setCategory(c)}>{c}</button>
          ))}
        </div>

        <div className="card" style={{ overflow: "hidden" }}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f5f0e8", borderBottom: "2px solid #e0d8cc" }}>
                  {["商品名稱／規格", "分類", "單價", "單位"].map(h => (
                    <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 13, color: "#888", fontWeight: 700, letterSpacing: 1, whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={4} style={{ textAlign: "center", padding: "56px", color: "#aaa", fontSize: 15 }}>
                    {loading ? "載入中..." : "🔍 找不到符合的商品"}
                  </td></tr>
                ) : filtered.map((p, i) => (
                  <tr key={p.id} className="row-hover" style={{ borderBottom: "1px solid #f0ebe0", background: i % 2 === 0 ? "#fff" : "#fdfcf9" }}>
                    <td style={{ padding: "14px 16px", fontWeight: 600, fontSize: 15 }}>
                      {p.name}{p.spec && <span className="spec-badge">{p.spec}</span>}
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <span className="tag" style={{ background: getCatColor(p.category) + "22", color: getCatColor(p.category) }}>{p.category}</span>
                    </td>
                    <td style={{ padding: "14px 16px", color: "#c0392b", fontWeight: 700, fontSize: 18 }}>NT$ {p.price.toLocaleString()}</td>
                    <td style={{ padding: "14px 16px", color: "#777", fontSize: 14 }}>{p.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length > 0 && (
            <div style={{ padding: "11px 16px", borderTop: "1px solid #f0ebe0", background: "#faf8f4", display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontSize: 13, color: "#999" }}>顯示 {filtered.length} / {products.length} 項</span>
              <span style={{ fontSize: 13, color: "#555" }}>平均單價：<strong style={{ color: "#c0392b" }}>NT$ {Math.round(filtered.reduce((s, p) => s + p.price, 0) / filtered.length).toLocaleString()}</strong></span>
            </div>
          )}
        </div>
      </div>

      {toast && (
        <div className="toast" style={{ background: toast.type === "error" ? "#c0392b" : "#1a1a1a", color: "#fff" }}>{toast.msg}</div>
      )}
    </div>
  );
}
