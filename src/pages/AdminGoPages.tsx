import { useEffect, useState, type FormEvent } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Edit, ExternalLink, Loader2, Save, X } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { saveGoPage } from "@/lib/go-pages.functions";
import { translateArticleToEnglish } from "@/lib/translate-article.functions";
import { goFieldsToTranslate, goPath, goSaveSchema, type GoContent, type GoPage } from "@/lib/go-page-model";
import { toast } from "sonner";

type Form = { id: string; slug: string; content: GoContent };
const contentOf = (p: GoPage): GoContent => structuredClone({ nav: p.nav, title: p.title, lead: p.lead, body: p.body });

export default function AdminGoPages({ initialPages }: { initialPages: GoPage[] }) {
  const router = useRouter();
  const save = useServerFn(saveGoPage);
  const translate = useServerFn(translateArticleToEnglish);
  const [pages, setPages] = useState(initialPages);
  const [form, setForm] = useState<Form | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { setPages(initialPages); }, [initialPages]);

  const close = () => { if (window.confirm("Закрити форму без збереження?")) setForm(null); };
  const set = (field: keyof GoContent, lang: "uk" | "en", value: string) =>
    setForm((current) => current ? { ...current, content: { ...current.content, [field]: { ...current.content[field], [lang]: value } } } : current);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form || busy) return;
    const saved = pages.find((p) => p.id === form.id);
    if (!saved) return;
    const checked = goSaveSchema.safeParse({ id: form.id, content: form.content });
    if (!checked.success) { toast.error(checked.error.issues[0]?.message ?? "Перевірте поля"); return; }
    setBusy(true);
    try {
      const content = structuredClone(form.content);
      const pending = goFieldsToTranslate(content, contentOf(saved));
      if (pending.length) {
        // The shared article translator carries the menu name in its short "location" slot.
        const en = await translate({ data: { title: content.title.uk, excerpt: content.lead.uk, content: content.body.uk, location: content.nav.uk, youtube_title: "", youtube_title_2: "" } });
        const translated = { nav: en.location_en, title: en.title_en, lead: en.excerpt_en, body: en.content_en };
        for (const field of pending) content[field].en = translated[field];
        setForm({ ...form, content });
      }
      const row = await save({ data: { id: form.id, content } });
      setPages((current) => current.map((p) => p.id === row.id ? row : p));
      setForm(null);
      toast.success(pending.length ? "Сторінку збережено, англійський переклад оновлено" : "Сторінку збережено");
      await router.invalidate();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Не вдалося зберегти сторінку");
    } finally { setBusy(false); }
  };

  return <div className="min-h-screen flex flex-col bg-background">
    <Header />
    <main className="container flex-1 py-8">
      <div className="flex items-center justify-between gap-3 flex-wrap mb-6">
        <h1 className="text-3xl font-display font-bold">Сторінки ГО — адміністрування</h1>
        <Button asChild variant="outline"><Link to="/admin">← В адмінку</Link></Button>
      </div>
      {form ? <form onSubmit={submit} className="space-y-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-semibold break-all">Редагування сторінки {goPath(form.slug)}</h2>
          <Button type="button" variant="ghost" size="icon" aria-label="Закрити форму" title="Закрити форму" disabled={busy} onClick={close}><X className="h-5 w-5" /></Button>
        </div>
        <fieldset disabled={busy} className="space-y-5 min-w-0">
          <Tabs defaultValue="uk">
            <TabsList><TabsTrigger value="uk">Українська</TabsTrigger><TabsTrigger value="en">English</TabsTrigger></TabsList>
            {(["uk", "en"] as const).map((lang) => <TabsContent key={lang} value={lang} className="space-y-4">
              {([["nav", "Коротка назва у змісті"], ["title", "Заголовок"], ["lead", "Підзаголовок"]] as const).map(([field, title]) => <div key={field}>
                <Label htmlFor={`go-${field}-${lang}`}>{title} ({lang === "uk" ? "UA" : "EN"})</Label>
                <Input id={`go-${field}-${lang}`} value={form.content[field][lang]} onChange={(e) => set(field, lang, e.target.value)} />
              </div>)}
              <div>
                <Label htmlFor={`go-body-${lang}`}>Текст сторінки ({lang === "uk" ? "UA" : "EN"})</Label>
                <Textarea id={`go-body-${lang}`} rows={24} className="font-mono text-sm" value={form.content.body[lang]} onChange={(e) => set("body", lang, e.target.value)} />
              </div>
            </TabsContent>)}
          </Tabs>
          <div className="rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground space-y-1">
            <p className="font-semibold text-foreground">Як оформити текст</p>
            <p><code>## Заголовок розділу</code> · <code>### Менший заголовок</code> · <code>- пункт списку</code> · <code>1. нумерований пункт</code> · <code>**жирний текст**</code> · <code>[текст посилання](/calendar)</code> · <code>---</code> — лінія. Абзаци розділяйте порожнім рядком.</p>
            <p>Англійський переклад оновиться сам, якщо ви змінили український текст і не чіпали англійський, або якщо англійське поле порожнє.</p>
          </div>
        </fieldset>
        <div className="flex gap-2"><Button type="submit" disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}Зберегти</Button><Button type="button" variant="outline" onClick={close} disabled={busy}>Скасувати</Button></div>
      </form> : <div className="divide-y divide-border">
        {pages.map((p) => <article key={p.id} className="flex gap-4 items-center py-4 flex-wrap sm:flex-nowrap">
          <div className="flex-1 min-w-0"><h2 className="font-semibold text-lg break-words">{p.title.uk}</h2><p className="text-sm text-muted-foreground break-all">{goPath(p.slug)}</p></div>
          <div className="flex gap-2"><Button asChild variant="outline" size="icon" title="Переглянути сторінку" aria-label={`Переглянути ${p.title.uk}`}><a href={goPath(p.slug)} target="_blank" rel="noopener"><ExternalLink className="h-4 w-4" /></a></Button><Button variant="outline" onClick={() => setForm({ id: p.id, slug: p.slug, content: contentOf(p) })}><Edit className="h-4 w-4" />Редагувати</Button></div>
        </article>)}
      </div>}
    </main><Footer />
  </div>;
}
