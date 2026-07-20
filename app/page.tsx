"use client";

import { useEffect, useRef, useState } from "react";

const defaults = {
  printedAt: "2026/7/20 23:52",
  documentTitle: "Transactions - business portal",
  brandMain: "NORTHSTAR",
  brandSub: "for BUSINESS",
  printedFrom: "Printed from Northstar for Business",
  heading: "Transaction details",
  account: "PERFBUS CHK (...1583)",
  amount: "-$50,000.00",
  transactionType: "Outgoing wire transfer",
  status: "POSTED",
  transactionId: "3111796190ES",
  swiftId: "NSBKUS33",
  beneficiaryAccount: "....2201",
  beneficiaryName: "YIWU YIYUNHANG INTL FREIGHT",
  beneficiaryAddress: "FORWARDING CO LTD. 251 SHENZHOU ROAD, HOUZHAI STREET, YIWU 322000 CN",
  relatedReferences: "IBH OF 26/07/09",
  additionalInfo: "INVOICE PAYMENT",
  notice: "For transaction details, please refer to the periodic statement for the official record of this transaction. For outgoing payments you may also access up to 13 months of wire transfer history from the activity page.",
  footerLeft: "Northstar Bank, N.A. Member FDIC",
  footerCenter: "©2026 Northstar Financial Co",
  footerRight: "Equal Opportunity Lender",
  url: "https://secure.example.com/business/transactions/transaction-details",
  pageNumber: "1/1",
};

type Data = typeof defaults;
type LogoTransform = { scale: number; x: number; y: number };
const defaultLogoTransform: LogoTransform = { scale: 1, x: 0, y: 0 };

function Field({ value, onChange, multiline = false, label }: { value: string; onChange: (v: string) => void; multiline?: boolean; label: string }) {
  const Tag = multiline ? "textarea" : "input";
  return <Tag className={`editable ${multiline ? "multiline" : ""}`} value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} rows={multiline ? 2 : undefined} />;
}

function Pair({ label, field, value, set }: { label: string; field: keyof Data; value: string; set: (key: keyof Data, value: string) => void }) {
  return <div className="pair"><Field label={label} value={value} onChange={(v) => set(field, v)} /><span>{label}</span></div>;
}

export default function Home() {
  const [data, setData] = useState<Data>(defaults);
  const [saved, setSaved] = useState(false);
  const [showWatermark, setShowWatermark] = useState(true);
  const [logoImage, setLogoImage] = useState("");
  const [logoTransform, setLogoTransform] = useState<LogoTransform>(defaultLogoTransform);
  const loaded = useRef(false);
  const logoInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const stored = localStorage.getItem("transaction-demo-data");
    if (stored) { try { setData({ ...defaults, ...JSON.parse(stored) }); } catch {} }
    setShowWatermark(localStorage.getItem("transaction-demo-watermark") !== "hidden");
    setLogoImage(localStorage.getItem("transaction-demo-logo") || "");
    const storedTransform = localStorage.getItem("transaction-demo-logo-transform");
    if (storedTransform) { try { setLogoTransform({ ...defaultLogoTransform, ...JSON.parse(storedTransform) }); } catch {} }
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    localStorage.setItem("transaction-demo-data", JSON.stringify(data));
    setSaved(true);
    const timer = setTimeout(() => setSaved(false), 1200);
    return () => clearTimeout(timer);
  }, [data]);

  const toggleWatermark = () => {
    setShowWatermark((current) => {
      const next = !current;
      localStorage.setItem("transaction-demo-watermark", next ? "visible" : "hidden");
      return next;
    });
  };

  const set = (key: keyof Data, value: string) => setData((current) => ({ ...current, [key]: value }));
  const reset = () => { if (confirm("恢复全部示例内容？当前修改将被清除。")) setData(defaults); };
  const uploadLogo = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) { alert("请选择图片文件。"); return; }
    if (file.size > 2 * 1024 * 1024) { alert("图片请控制在 2MB 以内。"); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      try {
        localStorage.setItem("transaction-demo-logo", result);
        setLogoImage(result);
      } catch {
        alert("图片太大，无法保存，请换一张更小的图片。");
      }
    };
    reader.readAsDataURL(file);
  };
  const removeLogo = () => {
    localStorage.removeItem("transaction-demo-logo");
    localStorage.removeItem("transaction-demo-logo-transform");
    setLogoImage("");
    setLogoTransform(defaultLogoTransform);
    if (logoInput.current) logoInput.current.value = "";
  };
  const adjustLogo = (change: Partial<LogoTransform>) => {
    setLogoTransform((current) => {
      const next = {
        scale: Math.min(2.5, Math.max(0.5, change.scale ?? current.scale)),
        x: Math.min(120, Math.max(-120, change.x ?? current.x)),
        y: Math.min(40, Math.max(-40, change.y ?? current.y)),
      };
      localStorage.setItem("transaction-demo-logo-transform", JSON.stringify(next));
      return next;
    });
  };

  return (
    <main>
      <div className="toolbar" aria-label="页面工具">
        <div><strong>交易详情编辑器</strong><small>{saved ? "已自动保存" : "点击页面中的文字即可修改"}</small></div>
        <div className="actions"><button onClick={toggleWatermark} className="secondary">{showWatermark ? "隐藏水印" : "显示水印"}</button><button onClick={reset} className="secondary">恢复示例</button><button onClick={() => window.print()}>打印 / 存为 PDF</button></div>
      </div>

      <article className={`sheet ${showWatermark ? "" : "watermark-hidden"}`}>
        <div className="permanent-watermark" aria-hidden="true">SAMPLE · NOT A BANK RECORD</div>
        <header className="print-header"><Field label="打印时间" value={data.printedAt} onChange={(v) => set("printedAt", v)} /><Field label="文档标题" value={data.documentTitle} onChange={(v) => set("documentTitle", v)} /></header>
        <div className={`logo-uploader ${logoImage ? "has-image" : ""}`}>
          <input ref={logoInput} type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(e) => uploadLogo(e.target.files?.[0])} className="logo-file-input" aria-label="上传品牌图片" />
          <button type="button" className="logo-select" onClick={() => logoInput.current?.click()}>
            {logoImage ? <img src={logoImage} alt="已上传的品牌图片" style={{ transform: `translate(${logoTransform.x}px, ${logoTransform.y}px) scale(${logoTransform.scale})` }} /> : <span><b>上传品牌图片</b><small>点击选择 PNG、JPG、WebP 或 GIF，最大 2MB</small></span>}
            <em className="logo-upload-hint">{logoImage ? "点击更换图片" : "选择图片"}</em>
          </button>
          {logoImage && <button type="button" className="logo-remove" onClick={removeLogo}>移除图片</button>}
          {logoImage && <div className="logo-controls" aria-label="图片位置和大小调整">
            <button type="button" onClick={() => adjustLogo({ scale: logoTransform.scale - 0.1 })} aria-label="缩小图片">−</button>
            <button type="button" onClick={() => adjustLogo({ scale: logoTransform.scale + 0.1 })} aria-label="放大图片">＋</button>
            <span className="control-divider" />
            <button type="button" onClick={() => adjustLogo({ x: logoTransform.x - 8 })} aria-label="图片向左移动">←</button>
            <button type="button" onClick={() => adjustLogo({ y: logoTransform.y - 5 })} aria-label="图片向上移动">↑</button>
            <button type="button" onClick={() => adjustLogo({ y: logoTransform.y + 5 })} aria-label="图片向下移动">↓</button>
            <button type="button" onClick={() => adjustLogo({ x: logoTransform.x + 8 })} aria-label="图片向右移动">→</button>
            <span className="control-divider" />
            <button type="button" className="reset-logo" onClick={() => adjustLogo(defaultLogoTransform)}>复位</button>
          </div>}
        </div>
        <Field label="来源说明" value={data.printedFrom} onChange={(v) => set("printedFrom", v)} />
        <Field label="主标题" value={data.heading} onChange={(v) => set("heading", v)} />
        <Field label="账户摘要" value={data.account} onChange={(v) => set("account", v)} />
        <div className="thick-rule" />

        <section className="summary">
          <div className="amount-block"><Field label="金额" value={data.amount} onChange={(v) => set("amount", v)} /><Field label="交易类型" value={data.transactionType} onChange={(v) => set("transactionType", v)} /></div>
          <div className="details-grid">
            <Pair label="Account name" field="account" value={data.account} set={set} />
            <Pair label="Status" field="status" value={data.status} set={set} />
            <Pair label="Transaction ID" field="transactionId" value={data.transactionId} set={set} />
            <Pair label="SWIFT/FED/CHIP ID" field="swiftId" value={data.swiftId} set={set} />
          </div>
        </section>

        <Section title="Beneficiary information">
          <Pair label="Account" field="beneficiaryAccount" value={data.beneficiaryAccount} set={set} />
          <Pair label="Name" field="beneficiaryName" value={data.beneficiaryName} set={set} />
          <div className="inline-row"><span>Address</span><Field multiline label="收款人地址" value={data.beneficiaryAddress} onChange={(v) => set("beneficiaryAddress", v)} /></div>
        </Section>
        <Section title="Bank information"><div className="inline-row"><span>Related references</span><Field label="关联参考" value={data.relatedReferences} onChange={(v) => set("relatedReferences", v)} /></div></Section>
        <Section title="Additional information"><div className="inline-row"><span>Additional information</span><Field label="附加信息" value={data.additionalInfo} onChange={(v) => set("additionalInfo", v)} /></div></Section>

        <div className="notice"><Field multiline label="交易说明" value={data.notice} onChange={(v) => set("notice", v)} /></div>
        <footer>
          <div className="footer-row"><Field label="页脚左侧" value={data.footerLeft} onChange={(v) => set("footerLeft", v)} /><Field label="页脚中间" value={data.footerCenter} onChange={(v) => set("footerCenter", v)} /><Field label="页脚右侧" value={data.footerRight} onChange={(v) => set("footerRight", v)} /></div>
          <div className="footer-bottom"><Field label="页面链接" value={data.url} onChange={(v) => set("url", v)} /><Field label="页码" value={data.pageNumber} onChange={(v) => set("pageNumber", v)} /></div>
        </footer>
      </article>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="info-section"><h2>{title}</h2><div className="section-body">{children}</div></section>;
}
