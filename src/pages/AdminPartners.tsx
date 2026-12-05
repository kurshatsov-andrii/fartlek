import { useEffect, useState, type FormEvent } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Edit, Plus, Save, X, Loader2, ExternalLink, Trash2 } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { savePartner } from "@/lib/partners.functions";
import { emptyPartner, partnerSaveSchema, type PartnerRecord, type PartnerSave } from "@/lib/partner-model";
import { toast } from "sonner";

export default function AdminPartners({ initialPartners }: { initialPartners: PartnerRecord[] }) {
  const router = useRouter();
  const save = useServerFn(savePartner);
  const [partners, setPartners] = useState(initialPartners);
  const [form, setForm] = useState<PartnerSave | null>(null);
  const [busy, setBusy] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  useEffect(() => { setPartners(initialPartners); }, [initialPartners]);
  useEffect(() => {
    if (!file) { setPreview(""); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const close = () => {
    if (!window.confirm("Закрити форму без збереження?")) return;
    setForm(null); setFile(null);
  };
  const edit = (p: PartnerRecord) => {
    const { id, slug, position, ...content } = p;
    setForm({ id, slug, position, content: structuredClone(content) });
    setFile(null);
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form || busy) return;
    // Validate before uploading; a failed save keeps both text and chosen file.
    const checked = partnerSaveSchema.safeParse({ ...form, content: { ...form.content, logo: file ? "https://upload.invalid/logo" : form.content.logo } });
    if (!checked.success) { toast.error(checked.error.issues[0]?.message ?? "Перевірте поля"); return; }
    setBusy(true);
    try {
      let logo = form.content.logo;
      if (file) {
        const extensions: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
        const extension = extensions[file.type];
        if (!extension) throw new Error("Оберіть зображення JPG, PNG або WebP");
        if (file.size > 5 * 1024 * 1024) throw new Error("Логотип має бути не більшим за 5 МБ");
        const path = `partners/${crypto.randomUUID()}.${extension}`;
        const bucket = supabase.storage.from("event-images");
        const { error } = await bucket.upload(path, file, { upsert: false, contentType: file.type });
        if (error) throw new Error("Не вдалося завантажити логотип");
        logo = bucket.getPublicUrl(path).data.publicUrl;
        setForm((current) => current ? { ...current, content: { ...current.content, logo } } : current);
        setFile(null);
      }
      const saved = await save({ data: { ...form, content: { ...form.content, logo } } });
      setPartners((current) => [...current.filter((p) => p.id !== saved.id), saved].sort((a, b) => a.position - b.position));
      setForm(null); setFile(null);
      toast.success("Партнера збережено");
      await router.invalidate();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Не вдалося зберегти партнера");
    } finally { setBusy(false); }
  };

  return <div className="min-h-screen flex flex-col bg-background">
    <Header />
    <main className="container flex-1 py-8">
      <div className="flex items-center justify-between gap-3 flex-wrap mb-6">
        <h1 className="text-3xl font-display font-bold">Партнери — адміністрування</h1>
        <div className="flex gap-2 flex-wrap">
          <Button asChild variant="outline"><Link to="/admin">← В адмінку</Link></Button>
          <Button disabled={!!form} onClick={() => { setForm(emptyPartner(partners.reduce((max, p) => Math.max(max, p.position), -1) + 1)); setFile(null); }}><Plus className="h-4 w-4" />Додати партнера</Button>
        </div>
      </div>
      {form ? <form onSubmit={submit} className="space-y-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-semibold">{form.id ? "Редагування партнера" : "Новий партнер"}</h2>
          <Button type="button" variant="ghost" size="icon" aria-label="Закрити форму" title="Закрити форму" disabled={busy} onClick={close}><X className="h-5 w-5" /></Button>
        </div>
        <fieldset disabled={busy} className="space-y-5 min-w-0">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><Label htmlFor="partner-slug">Адреса сторінки</Label><Input id="partner-slug" value={form.slug} readOnly={!!form.id} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="partner-name" required /></div>
            <div><Label htmlFor="partner-position">Порядок у списку</Label><Input id="partner-position" type="number" min="0" step="1" value={form.position} onChange={(e) => setForm({ ...form, position: Number(e.target.value) })} required /></div>
            <div className="sm:col-span-2"><Label htmlFor="partner-url">Сайт або соцмережа партнера</Label><Input id="partner-url" type="url" value={form.content.url} onChange={(e) => setForm({ ...form, content: { ...form.content, url: e.target.value } })} required /></div>
            <div><Label htmlFor="partner-logo">Посилання на логотип</Label><Input id="partner-logo" value={form.content.logo} onChange={(e) => { setFile(null); setForm({ ...form, content: { ...form.content, logo: e.target.value } }); }} /></div>
            <div><Label htmlFor="partner-file">Завантажити логотип</Label><Input key={form.id ?? "new"} id="partner-file" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></div>
          </div>
          {(preview || form.content.logo) && <img src={preview || form.content.logo} alt="Логотип партнера" className="h-40 w-40 rounded-lg object-cover border border-border" />}
          <Tabs defaultValue="uk">
            <TabsList><TabsTrigger value="uk">Українська</TabsTrigger><TabsTrigger value="en">English</TabsTrigger></TabsList>
            {(["uk", "en"] as const).map((lang) => <TabsContent key={lang} value={lang} className="space-y-4">
              {([ ["name", "Назва"], ["tagline", "Підзаголовок"], ["short", "Короткий опис картки"] ] as const).map(([key, title]) => <div key={key}>
                <Label htmlFor={`partner-${key}-${lang}`}>{title} ({lang === "uk" ? "UA" : "EN"})</Label>
                <Input id={`partner-${key}-${lang}`} value={form.content[key][lang]} onChange={(e) => setForm({ ...form, content: { ...form.content, [key]: { ...form.content[key], [lang]: e.target.value } } })} />
              </div>)}
              <div className="space-y-3">
                {form.content.about.map((paragraph, index) => <div key={index} className="flex gap-2 items-start">
                  <div className="flex-1 min-w-0"><Label htmlFor={`partner-about-${lang}-${index}`}>Опис — абзац {index + 1} ({lang === "uk" ? "UA" : "EN"})</Label>
                    <Textarea id={`partner-about-${lang}-${index}`} rows={4} value={paragraph[lang]} onChange={(e) => setForm({ ...form, content: { ...form.content, about: form.content.about.map((p, i) => i === index ? { ...p, [lang]: e.target.value } : p) } })} />
                  </div>
                  <Button type="button" variant="ghost" size="icon" className="mt-6" aria-label={`Видалити абзац ${index + 1}`} title="Видалити абзац" onClick={() => setForm({ ...form, content: { ...form.content, about: form.content.about.filter((_, i) => i !== index), brandsAfter: Math.max(0, (form.content.brandsAfter ?? form.content.about.length) - (index < (form.content.brandsAfter ?? form.content.about.length) ? 1 : 0)) } })}><Trash2 className="h-4 w-4" /></Button>
                </div>)}
                <Button type="button" variant="outline" onClick={() => setForm({ ...form, content: { ...form.content, about: [...form.content.about, { uk: "", en: "" }] } })}><Plus className="h-4 w-4" />Додати абзац</Button>
              </div>
              <div><Label htmlFor={`partner-brands-${lang}`}>Бренди — кожен з нового рядка ({lang === "uk" ? "UA" : "EN"})</Label><Textarea id={`partner-brands-${lang}`} value={(form.content.brands ?? []).map((p) => p[lang]).join("\n")} onChange={(e) => {
                const lines = e.target.value.split("\n");
                const current = form.content.brands ?? [];
                setForm({ ...form, content: { ...form.content, brands: Array.from({ length: Math.max(lines.length, current.length) }, (_, i) => ({ uk: current[i]?.uk ?? "", en: current[i]?.en ?? "", [lang]: lines[i] ?? "" })) } });
              }} /></div>
              <div><Label htmlFor={`partner-promo-${lang}`}>Пропозиція або промокод ({lang === "uk" ? "UA" : "EN"})</Label><Input id={`partner-promo-${lang}`} value={form.content.promo?.[lang] ?? ""} onChange={(e) => setForm({ ...form, content: { ...form.content, promo: { uk: form.content.promo?.uk ?? "", en: form.content.promo?.en ?? "", [lang]: e.target.value } } })} /></div>
            </TabsContent>)}
          </Tabs>
          {!!form.content.brands?.length && <div><Label htmlFor="partner-brands-after">Бренди після абзацу</Label><Input id="partner-brands-after" type="number" min="0" max={form.content.about.length} value={form.content.brandsAfter ?? form.content.about.length} onChange={(e) => setForm({ ...form, content: { ...form.content, brandsAfter: Number(e.target.value) } })} /></div>}
        </fieldset>
        <div className="flex gap-2"><Button type="submit" disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}Зберегти</Button><Button type="button" variant="outline" onClick={close} disabled={busy}>Скасувати</Button></div>
      </form> : <div className="divide-y divide-border">
        {partners.map((p) => <article key={p.id} className="flex gap-4 items-center py-4 flex-wrap sm:flex-nowrap">
          <img src={p.logo} alt={p.name.uk} className="w-20 h-20 object-cover rounded-lg shrink-0" />
          <div className="flex-1 min-w-0"><h2 className="font-semibold text-lg break-words">{p.name.uk}</h2><p className="text-sm text-muted-foreground break-words">{p.tagline.uk}</p></div>
          <div className="flex gap-2"><Button asChild variant="outline" size="icon" title="Переглянути партнера" aria-label={`Переглянути ${p.name.uk}`}><Link to="/partners/$slug" params={{ slug: p.slug }}><ExternalLink className="h-4 w-4" /></Link></Button><Button variant="outline" onClick={() => edit(p)}><Edit className="h-4 w-4" />Редагувати</Button></div>
        </article>)}
        {!partners.length && <p className="text-muted-foreground py-8">Партнерів ще немає</p>}
      </div>}
    </main><Footer />
  </div>;
}