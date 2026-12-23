import { useEffect, useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";

import { ConsentDocumentPreview } from "@/components/ConsentDocument";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApp } from "@/contexts/AppContext";
import { supabase } from "@/integrations/supabase/client";
import { CONSENT_VERSION, consentProblem } from "@/lib/consent-terms";

export type ConsentParticipant = { fullName: string; birthDate: string | null; city: string | null; email: string | null; phone: string | null };
export type ConsentEvent = { title: string; date: string; location: string | null };
export type EmergencyContact = { name: string; phone: string };

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  participant: ConsentParticipant;
  event: ConsentEvent;
  /** What the confirming button does next: register, or register and pay. */
  confirmLabel: string;
  busy: boolean;
  onConfirm: (contact: EmergencyContact) => void;
};

/** The step before every registration, paid or free: read the consent, tick it, then go on. */
export function ConsentGateDialog({ open, onOpenChange, userId, participant, event, confirmLabel, busy, onConfirm }: Props) {
  const { lang } = useApp();
  const uk = lang === "uk";
  const [agreed, setAgreed] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [problem, setProblem] = useState<string | null>(null);

  // Each opening is a fresh signature; the emergency contact is offered from the last signed consent.
  useEffect(() => {
    if (!open) return;
    setAgreed(false);
    setProblem(null);
    let cancelled = false;
    void supabase
      .from("participant_consents")
      .select("emergency_contact_name, emergency_contact_phone")
      .eq("user_id", userId)
      .order("signed_at", { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (cancelled || !data) return;
        setName((current) => current || (data.emergency_contact_name ?? ""));
        setPhone((current) => current || (data.emergency_contact_phone ?? ""));
      });
    return () => {
      cancelled = true;
    };
  }, [open, userId]);

  const confirm = () => {
    const missing = consentProblem({ agreed, emergencyName: name, emergencyPhone: phone });
    if (missing === "contact") {
      setProblem(uk ? "Вкажіть ім'я та телефон контактної особи на випадок екстреної ситуації." : "Enter the name and phone of your emergency contact.");
      return;
    }
    if (missing === "agree") {
      setProblem(uk ? "Поставте галочку, що ви ознайомилися зі Згодою." : "Tick the box to confirm you have read the consent.");
      return;
    }
    onConfirm({ name: name.trim(), phone: phone.trim() });
  };

  return (
    <Dialog open={open} onOpenChange={(next) => (busy ? undefined : onOpenChange(next))}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{uk ? "Згода на участь" : "Participation consent"}{participant.fullName ? ` — ${participant.fullName}` : ""}</DialogTitle>
          <DialogDescription>
            {uk
              ? "Щоб зареєструватися на подію, учасник має підписати Згоду. Прочитайте документ, вкажіть контактну особу на випадок екстреної ситуації та поставте галочку."
              : "To register for the event, the participant must sign the consent. Read the document, add an emergency contact and tick the box."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="consent-contact-name">{uk ? "Ім'я контактної особи" : "Emergency contact name"}</Label>
            <Input id="consent-contact-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="consent-contact-phone">{uk ? "Телефон контактної особи" : "Emergency contact phone"}</Label>
            <Input id="consent-contact-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+380..." autoComplete="off" />
          </div>
        </div>

        <ConsentDocumentPreview
          signed={false}
          data={{
            full_name: participant.fullName,
            birth_date: participant.birthDate,
            city: participant.city,
            email: participant.email,
            phone: participant.phone,
            emergency_contact_name: name || null,
            emergency_contact_phone: phone || null,
            event_title: event.title,
            event_date: event.date,
            event_location: event.location,
            signed_at: new Date().toISOString(),
            signed_ip: null,
            consent_version: CONSENT_VERSION,
          }}
        />

        <label className="flex items-start gap-2 text-sm">
          <Checkbox checked={agreed} onCheckedChange={(v) => { setAgreed(!!v); setProblem(null); }} className="mt-0.5" />
          <span>
            {uk
              ? "Я ознайомився(-лася) з умовами та підтверджую свою згоду на участь у Заході."
              : "I have read the conditions and consent to participate."}
          </span>
        </label>
        {problem ? <p role="alert" className="text-sm text-destructive">{problem}</p> : null}
        <Button onClick={confirm} disabled={busy || !agreed} className="w-full">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
          {confirmLabel}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
