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
  const loaded = useRef(false);

  useEffect(() => {
    const stored = localStorage.getItem("transaction-demo-data");
    if (stored) { try { setData({ ...defaults, ...JSON.parse(stored) }); } catch {} }
    setShowWatermark(localStorage.getItem("transaction-demo-watermark") !== "hidden");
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

  return (
    <main>
      <div className="toolbar" aria-label="页面工具">
        <div><strong>交易详情编辑器</strong><small>{saved ? "已自动保存" : "点击页面中的文字即可修改"}</small></div>
        <div className="actions"><button onClick={toggleWatermark} className="secondary">{showWatermark ? "隐藏水印" : "显示水印"}</button><button onClick={reset} className="secondary">恢复示例</button><button onClick={() => window.print()}>打印 / 存为 PDF</button></div>
      </div>

      <article className={`sheet ${showWatermark ? "" : "watermark-hidden"}`}>
        <div className="permanent-watermark" aria-hidden="true">SAMPLE · NOT A BANK RECORD</div>
        <div className="demo-band">演示模板 · 非银行凭证 · SAMPLE ONLY</div>
        <header className="print-header"><Field label="打印时间" value={data.printedAt} onChange={(v) => set("printedAt", v)} /><Field label="文档标题" value={data.documentTitle} onChange={(v) => set("documentTitle", v)} /></header>
        <div className="brand"><Field label="品牌名称" value={data.brandMain} onChange={(v) => set("brandMain", v)} /><Field label="品牌副标题" value={data.brandSub} onChange={(v) => set("brandSub", v)} /></div>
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
