import { KharkivSeasonLink } from "@/components/KharkivSeasonLink";
import { useEffect, useState } from "react";
import { Send, MessagesSquare, Music2, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { Link } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { BlogPost, localizePost, formatBlogDate } from "@/lib/blog";
import { BRAND_LOGO_SMALL as logo } from "@/lib/brand-logo";
import { imageDeliveryUrl } from "@/lib/image-delivery";

import { TELEGRAM_CHANNEL_URL, TELEGRAM_CHAT_URL, TELEGRAM_MUSIC_URL } from "@/lib/social";

export { TELEGRAM_CHANNEL_URL, TELEGRAM_CHAT_URL };

export const TelegramCommunity = ({ showBlog = false }: { showBlog?: boolean }) => {
  const { lang } = useApp();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  useEffect(() => {
    if (!showBlog) return;
    supabase.from("blog_posts").select("*").eq("is_published", true)
      .order("event_date", { ascending: false }).limit(2)
      .then(({ data }) => setPosts((data as BlogPost[]) ?? []));
  }, [showBlog]);
  const L = lang === "uk" ? { blog: "Останні статті блогу", allPosts: "Усі записи" } : { blog: "Latest from the blog", allPosts: "All posts" };
  const T = lang === "uk"
    ? {
        eyebrow: "Спільнота",
        title: "Бігова спільнота Фартлек",
        subtitle: "Анонси забігів, спільні тренування, поради та живе спілкування з бігунами.",
        aboutText: "Ми — бігова спільнота Фартлек: за свободу вибору бігуна, єдність бігунів Харкова та інших міст і бігову культуру без поділу на «наших» і «чужих».",
        aboutCta: "Дізнатися більше про нас",
        statsCta: "Фартлек у цифрах",
        reviewCta: "Підсумки 2026",
        contactsCta: "Контакти",
        channelTitle: "Телеграм-канал",
        channelText: "Анонси стартів, новини та важливі оновлення.",
        channelCta: "Приєднатися до каналу",
        chatTitle: "Телеграм-чат",
        chatText: "Спілкування, пошук компанії на пробіжку, питання та відповіді.",
        chatCta: "Приєднатися до чату",
        musicTitle: "Музика для бігу — Гурт Фартлек",
        musicText: "Пісні, які тримають темп на тренуваннях і забігах.",
        musicCta: "Слухати в Telegram",
      }
    : {
        eyebrow: "Community",
        title: "Fartlek running community",
        subtitle: "Race announcements, group runs, tips and live chat with fellow runners.",
        aboutText: "We are the Fartlek running community: for the runner's freedom of choice, unity of runners in Kharkiv and beyond, and running culture without division into 'ours' and 'theirs'.",
        aboutCta: "Learn more about us",
        statsCta: "Fartlek in numbers",
        reviewCta: "2026 in review",
        contactsCta: "Contacts",
        channelTitle: "Telegram channel",
        channelText: "Race announcements, news and important updates.",
        channelCta: "Join the channel",
        chatTitle: "Telegram chat",
        chatText: "Chat, find running partners, ask questions.",
        chatCta: "Join the chat",
        musicTitle: "Running music — Fartlek Band",
        musicText: "Songs that keep your pace on training runs and races.",
        musicCta: "Listen on Telegram",
      };

  const cards = [
    { icon: Send, title: T.channelTitle, text: T.channelText, cta: T.channelCta, url: TELEGRAM_CHANNEL_URL },
    { icon: MessagesSquare, title: T.chatTitle, text: T.chatText, cta: T.chatCta, url: TELEGRAM_CHAT_URL },
    { icon: Music2, title: T.musicTitle, text: T.musicText, cta: T.musicCta, url: TELEGRAM_MUSIC_URL },
  ];

  return (
    <section className="py-6 sm:py-8">
      <div className="container">
        <div>
          <div>
            <div className="text-xs uppercase tracking-wider text-primary font-semibold">{T.eyebrow}</div>
            <h2 className="mt-2 font-display text-2xl md:text-3xl font-bold">{T.title}</h2>
            <p className="mt-2 text-muted-foreground">{T.subtitle}</p>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              {T.aboutText}{" "}
              <Link to="/about" className="font-semibold text-primary hover:underline">{T.aboutCta}</Link>{" · "}
              <Link to="/results" className="font-semibold text-primary hover:underline">{T.statsCta}</Link>{" · "}
              <Link to="/pidsumky-2026" className="font-semibold text-primary hover:underline">{T.reviewCta}</Link>{" · "}
              <KharkivSeasonLink variant="inline" />{" · "}
              <Link to="/contacts" className="font-semibold text-primary hover:underline">{T.contactsCta}</Link>
            </p>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {cards.map((c) => (
              <div key={c.url} className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-hero">
                  <c.icon className="h-5 w-5 text-primary-foreground" strokeWidth={2.4} />
                </div>
                <div className="font-semibold">{c.title}</div>
                <p className="text-sm text-muted-foreground flex-1">{c.text}</p>
                <Button asChild className="w-full sm:w-auto">
                  <a href={c.url} target="_blank" rel="noopener noreferrer">{c.cta}</a>
                </Button>
              </div>
            ))}
          </div>
          </div>
          {posts.length > 0 && (
            <div className="mt-6">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-xl font-bold">{L.blog}</h3>
                <Link to="/blog" className="text-sm text-primary hover:underline">{L.allPosts} →</Link>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {posts.map((raw) => localizePost(raw as BlogPost, lang)).map((p) => (
                  <Link key={p.id} to={`/blog/${p.slug}`} className="group flex gap-3 rounded-lg border border-border bg-card p-3 transition-base hover:border-primary">
                    <img src={imageDeliveryUrl(p.cover_url || p.photos?.[0] || logo, 256)} alt={p.title} loading="lazy" decoding="async" width={128} height={96} onError={(event) => { const original = p.cover_url || p.photos?.[0] || logo; if (event.currentTarget.getAttribute("src") !== original) event.currentTarget.src = original; }} className="h-24 w-24 shrink-0 rounded-md object-cover sm:w-32" />
                    <div className="min-w-0 space-y-1">
                      {p.event_date && <div className="flex items-center gap-1 text-xs text-muted-foreground"><Calendar className="h-3.5 w-3.5" />{formatBlogDate(p.event_date, lang)}</div>}
                      <div className="font-semibold group-hover:text-primary transition-base">{p.title}</div>
                      {p.excerpt && <p className="text-sm text-muted-foreground line-clamp-2">{p.excerpt}</p>}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
    </section>
  );
};
