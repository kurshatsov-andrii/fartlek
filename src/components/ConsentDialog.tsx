import { useEffect, useRef, useState } from "react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { Loader2, FileText, Download, CheckCircle2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useApp } from "@/contexts/AppContext";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ConsentDocument } from "@/components/ConsentDocument";

type Props = {
  registrationId: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  eventLocation?: string | null;
  participantName: string;
  participantBirthDate?: string | null;
  participantCity?: string | null;
  participantEmail?: string | null;
  participantPhone?: string | null;
};

type ConsentRow = {
  id: string;
  full_name: string;
  birth_date: string | null;
  city: string | null;
  email: string | null;
  phone: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  event_title: string;
  event_date: string;
  event_location: string | null;
  signed_at: string;
  signed_ip: string | null;
  consent_version: string;
};

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric" });

const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString("uk-UA", { dateOptions: { day: "numeric" } } as any) ||
  new Date(iso).toLocaleString("uk-UA");

export const ConsentDialog = ({
  registrationId,
  eventId,
  eventTitle,
  eventDate,
  eventLocation,
  participantName,
  participantBirthDate,
  participantCity,
  participantEmail,
  participantPhone,
}: Props) => {
  const { lang } = useApp();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [signing, setSigning] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [consent, setConsent] = useState<ConsentRow | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [emName, setEmName] = useState("");
  const [emPhone, setEmPhone] = useState("");
  const docRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    if (open) setLoading(true);
    supabase
      .from("participant_consents")
      .select("*")
      .eq("registration_id", registrationId)
      .maybeSingle()
      .then(({ data }) => {
        if (cancelled) return;
        setConsent(data as ConsentRow | null);
        if (data) {
          setEmName(data.emergency_contact_name ?? "");
          setEmPhone(data.emergency_contact_phone ?? "");
        }
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, registrationId, user]);


  const sign = async () => {
    if (!user || !agreed) return;
    if (!emName.trim() || !emPhone.trim()) {
      toast.error(
        lang === "uk"
          ? "Вкажіть контактну особу на випадок екстреної ситуації"
          : "Please provide emergency contact info"
      );
      return;
    }
    setSigning(true);
    try {
      let ip: string | null = null;
      try {
        const r = await fetch("https://api.ipify.org?format=json");
        ip = (await r.json())?.ip ?? null;
      } catch {}

      const payload = {
        registration_id: registrationId,
        user_id: user.id,
        event_id: eventId,
        full_name: participantName,
        birth_date: participantBirthDate ?? null,
        city: participantCity ?? null,
        email: participantEmail ?? user.email ?? null,
        phone: participantPhone ?? null,
        emergency_contact_name: emName.trim(),
        emergency_contact_phone: emPhone.trim(),
        event_title: eventTitle,
        event_date: eventDate,
        event_location: eventLocation ?? null,
        signed_ip: ip,
        signed_user_agent: navigator.userAgent.slice(0, 500),
      };

      const { data, error } = await supabase
        .from("participant_consents")
        .upsert(payload, { onConflict: "registration_id" })
        .select()
        .single();
      if (error) throw error;
      setConsent(data as ConsentRow);
      toast.success(lang === "uk" ? "Згоду підписано" : "Consent signed");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSigning(false);
    }
  };

  const downloadPdf = async () => {
    if (!docRef.current) return;
    setDownloading(true);
    // Render off-screen at full size to avoid CSS transform/scale artifacts
    // (the on-screen preview is scaled down, which makes html2canvas overlap glyphs).
    const clone = docRef.current.cloneNode(true) as HTMLElement;
    const holder = document.createElement("div");
    holder.style.position = "fixed";
    holder.style.left = "-10000px";
    holder.style.top = "0";
    holder.style.width = "794px";
    holder.style.background = "#ffffff";
    clone.style.transform = "none";
    clone.style.width = "794px";
    holder.appendChild(clone);
    document.body.appendChild(holder);
    try {
      const canvas = await html2canvas(clone, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
        windowWidth: 794,
      });
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pageW = 210;
      const pageH = 297;
      const margin = 10;
      const targetW = pageW - margin * 2;
      const imgRatio = canvas.height / canvas.width;
      const fullH = targetW * imgRatio;
      const pxPerMm = canvas.width / targetW;
      const pageContentH = pageH - margin * 2;
      const pageContentHpx = pageContentH * pxPerMm;

      const imgData = canvas.toDataURL("image/jpeg", 0.92);

      if (fullH <= pageContentH) {
        pdf.addImage(imgData, "JPEG", margin, margin, targetW, fullH);
      } else {
        // multi-page: slice canvas
        let renderedHeight = 0;
        const totalHeight = canvas.height;
        while (renderedHeight < totalHeight) {
          const sliceHeight = Math.min(pageContentHpx, totalHeight - renderedHeight);
          const sliceCanvas = document.createElement("canvas");
          sliceCanvas.width = canvas.width;
          sliceCanvas.height = sliceHeight;
          const ctx = sliceCanvas.getContext("2d");
          if (!ctx) break;
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
          ctx.drawImage(
            canvas,
            0,
            renderedHeight,
            canvas.width,
            sliceHeight,
            0,
            0,
            canvas.width,
            sliceHeight
          );
          const sliceData = sliceCanvas.toDataURL("image/jpeg", 0.92);
          const sliceHmm = sliceHeight / pxPerMm;
          if (renderedHeight > 0) pdf.addPage();
          pdf.addImage(sliceData, "JPEG", margin, margin, targetW, sliceHmm);
          renderedHeight += sliceHeight;
        }
      }
      pdf.save(`consent-${participantName.replace(/\s+/g, "_")}.pdf`);
    } finally {
      document.body.removeChild(holder);
      setDownloading(false);
    }
  };

  const signed = !!consent;
  const data: ConsentRow = consent ?? ({
    full_name: participantName,
    birth_date: participantBirthDate ?? null,
    city: participantCity ?? null,
    email: participantEmail ?? user?.email ?? null,
    phone: participantPhone ?? null,
    emergency_contact_name: emName || null,
    emergency_contact_phone: emPhone || null,
    event_title: eventTitle,
    event_date: eventDate,
    event_location: eventLocation ?? null,
    signed_at: new Date().toISOString(),
    signed_ip: null,
    consent_version: "v1",
    id: "",
  } as ConsentRow);

  const shortName = (participantName || "").trim().split(/\s+/).slice(0, 2).join(" ");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="max-w-full">
          <FileText className="h-4 w-4" />
          <span className="truncate">
            {lang === "uk" ? "Згода" : "Consent"}
            {shortName ? `: ${shortName}` : ""}
          </span>
          {signed && <CheckCircle2 className="h-3.5 w-3.5 text-green-600 shrink-0" />}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {lang === "uk" ? "Згода на участь" : "Participation consent"}
            {participantName ? ` — ${participantName}` : ""}
          </DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : (
          <>
            {!signed && (
              <div className="space-y-3 border rounded-lg p-4 bg-muted/30">
                <p className="text-sm text-muted-foreground">
                  {lang === "uk"
                    ? "Вкажіть контактну особу на випадок екстреної ситуації, ознайомтесь з умовами та підпишіть документ."
                    : "Provide emergency contact, review and sign the consent."}
                </p>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <Label>{lang === "uk" ? "Ім'я контактної особи" : "Emergency contact name"}</Label>
                    <Input value={emName} onChange={(e) => setEmName(e.target.value)} />
                  </div>
                  <div>
                    <Label>{lang === "uk" ? "Телефон контактної особи" : "Emergency contact phone"}</Label>
                    <Input value={emPhone} onChange={(e) => setEmPhone(e.target.value)} placeholder="+380..." />
                  </div>
                </div>
              </div>
            )}

            {/* Document preview (also used for PDF render) */}
            <div className="border rounded-md bg-white overflow-hidden">
              <div
                style={{
                  width: "100%",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: 794,
                    transform: "scale(var(--doc-scale, 1))",
                    transformOrigin: "top left",
                    height: "auto",
                  }}
                  ref={(el) => {
                    if (!el) return;
                    const parent = el.parentElement;
                    if (!parent) return;
                    const apply = () => {
                      const pw = parent.clientWidth;
                      const s = Math.min(1, pw / 794);
                      el.style.setProperty("--doc-scale", String(s));
                      el.style.height = `${el.firstElementChild ? (el.firstElementChild as HTMLElement).offsetHeight * s : 0}px`;
                    };
                    apply();
                    const ro = new ResizeObserver(apply);
                    ro.observe(parent);
                    if (el.firstElementChild) ro.observe(el.firstElementChild);
                  }}
                >
              <ConsentDocument ref={docRef} data={data} signed={signed} registrationId={registrationId} />
                </div>
              </div>
            </div>


            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              {!signed ? (
                <>
                  <label className="flex items-start gap-2 text-sm flex-1">
                    <Checkbox
                      checked={agreed}
                      onCheckedChange={(v) => setAgreed(!!v)}
                      className="mt-0.5"
                    />
                    <span>
                      {lang === "uk"
                        ? "Я ознайомився(-лася) з умовами та підтверджую свою згоду на участь у Заході."
                        : "I have read the conditions and consent to participate."}
                    </span>
                  </label>
                  <Button onClick={sign} disabled={!agreed || signing}>
                    {signing ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                    {lang === "uk" ? "Підписати онлайн" : "Sign online"}
                  </Button>
                </>
              ) : (
                <Button onClick={downloadPdf} disabled={downloading} className="flex-1">
                  {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                  {lang === "uk" ? "Завантажити PDF" : "Download PDF"}
                </Button>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ConsentDialog;
