"use client";
import { useEffect, useState } from "react";
import StudioNav from "../components/StudioNav";
import StudioFooter from "../components/StudioFooter";
import { defaultData, normalizeSiteData, type SiteData } from "../content-data";

export default function Contact() {
  const [data, setData] = useState<SiteData>(defaultData);
  const [form, setForm] = useState({ name: "", project: "Art commission", budget: "10–20 triệu", message: "" });
  const [sending, setSending] = useState(false);
  useEffect(() => { fetch("/api/content").then(r => r.json()).then(v => setData(normalizeSiteData(v.data))).catch(() => {}); }, []);
  const send = async () => {
    setSending(true);
    await fetch("/api/inquiries", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(form) }).catch(() => null);
    const text = `Xin chào Minh Hằng Studio!\nTên: ${form.name}\nDự án: ${form.project}\nNgân sách: ${form.budget}\nMô tả: ${form.message}`;
    window.open(`https://zalo.me/${data.zalo}?text=${encodeURIComponent(text)}`, "_blank");
    setSending(false);
  };
  return <main className="route-page contact-route"><StudioNav light/><section className="contact-head"><span className="route-code">INDEX / 05</span><h1 data-reveal>SAY<br/><em>HELLO.</em></h1><p data-reveal>Một bức tường trống, một thương hiệu mới hay một ý tưởng chưa gọi được tên — kể mình nghe.</p></section><section className="contact-grid"><form onSubmit={e => { e.preventDefault(); send(); }} data-reveal><label><span>01 / YOUR NAME</span><input required value={form.name} onChange={e => setForm({...form,name:e.target.value})} placeholder="Tên của bạn"/></label><label><span>02 / PROJECT TYPE</span><select value={form.project} onChange={e => setForm({...form,project:e.target.value})}><option>Art commission</option><option>Brand visuals</option><option>Space & objects</option><option>Mua art print</option><option>Something else</option></select></label><label><span>03 / ESTIMATED BUDGET</span><select value={form.budget} onChange={e => setForm({...form,budget:e.target.value})}><option>Dưới 10 triệu</option><option>10–20 triệu</option><option>20–50 triệu</option><option>Trên 50 triệu</option><option>Chưa xác định</option></select></label><label><span>04 / TELL ME MORE</span><textarea required value={form.message} onChange={e => setForm({...form,message:e.target.value})} placeholder="Bối cảnh, mục tiêu, deadline..."/></label><button disabled={sending} type="submit"><span>{sending ? "SAVING REQUEST..." : "SAVE & SEND VIA ZALO"}</span><b>↗</b></button></form><aside data-reveal><div><span>DIRECT CONTACT</span><a href={`mailto:${data.email}`}>{data.email}</a><a href={`https://zalo.me/${data.zalo}`} target="_blank">Zalo / {data.zalo}</a></div><div><span>SOCIAL</span><p>{data.instagram}</p></div><div><span>STUDIO</span><p>{data.location}<br/>Mon—Fri / 09:00—18:00</p></div><div className="contact-orbit"><i/><b/><em>LET’S<br/>WORK<br/>TOGETHER</em></div></aside></section><StudioFooter/></main>;
}
