"use client";

import type { Artwork, SiteData } from "../content-data";

export default function TranslationPanels({ tab, data, setData }: { tab: string; data: SiteData; setData: React.Dispatch<React.SetStateAction<SiteData>> }) {
  const setSite = <K extends keyof SiteData>(key: K, value: SiteData[K]) => setData(current => ({ ...current, [key]: value }));
  const updateArt = <K extends keyof Artwork>(id: number, key: K, value: Artwork[K]) => setData(current => ({ ...current, artworks: current.artworks.map(art => art.id === id ? { ...art, [key]: value } : art) }));

  if (tab === "brand") return <section className="admin-panel full translation-panel"><div className="panel-title"><h2>Thông tin thương hiệu · English</h2><span>Hiển thị khi khách chọn EN</span></div><div className="art-fields">
    {([['eyebrowEn','Eyebrow'],['announcementEn','Announcement'],['locationEn','Location']] as const).map(([key,label])=><div className="field" key={key}><label>{label} (EN)</label><input value={data[key]||""} onChange={e=>setSite(key,e.target.value)}/></div>)}
    <div className="field wide"><label>Headline (EN)</label><textarea value={data.headlineEn||""} onChange={e=>setSite("headlineEn",e.target.value)}/></div>
    <div className="field wide"><label>Short introduction (EN)</label><textarea value={data.introEn||""} onChange={e=>setSite("introEn",e.target.value)}/></div>
    <div className="field wide"><label>Designer story (EN)</label><textarea value={data.aboutEn||""} onChange={e=>setSite("aboutEn",e.target.value)}/></div>
  </div></section>;

  if (tab === "artworks") return <section className="admin-panel full translation-panel"><div className="panel-title"><h2>Tác phẩm · English</h2><span>Điền bản dịch tương ứng</span></div><div className="repeat-editor">{data.artworks.map(art=><div className="repeat-item" key={art.id}><b>{art.title}</b><div className="art-fields"><div className="field"><label>Title (EN)</label><input value={art.titleEn||""} onChange={e=>updateArt(art.id,"titleEn",e.target.value)}/></div><div className="field"><label>Category (EN)</label><input value={art.categoryEn||""} onChange={e=>updateArt(art.id,"categoryEn",e.target.value)}/></div><div className="field wide"><label>Description (EN)</label><textarea value={art.descriptionEn||""} onChange={e=>updateArt(art.id,"descriptionEn",e.target.value)}/></div></div></div>)}</div></section>;

  if (tab === "content") return <section className="admin-panel full translation-panel"><div className="panel-title"><h2>Testimonials & FAQ · English</h2></div><div className="repeat-editor">{data.testimonials.map((item,i)=><div className="repeat-item" key={`testimonial-${i}`}><b>{item.name}</b><div className="field"><label>Quote (EN)</label><textarea value={item.quoteEn||""} onChange={e=>setSite("testimonials",data.testimonials.map((x,n)=>n===i?{...x,quoteEn:e.target.value}:x))}/></div><div className="field"><label>Role (EN)</label><input value={item.roleEn||""} onChange={e=>setSite("testimonials",data.testimonials.map((x,n)=>n===i?{...x,roleEn:e.target.value}:x))}/></div></div>)}{data.faqs.map((item,i)=><div className="repeat-item" key={`faq-${i}`}><b>FAQ {i+1}</b><div className="field"><label>Question (EN)</label><input value={item.questionEn||""} onChange={e=>setSite("faqs",data.faqs.map((x,n)=>n===i?{...x,questionEn:e.target.value}:x))}/></div><div className="field"><label>Answer (EN)</label><textarea value={item.answerEn||""} onChange={e=>setSite("faqs",data.faqs.map((x,n)=>n===i?{...x,answerEn:e.target.value}:x))}/></div></div>)}</div></section>;
  return null;
}
