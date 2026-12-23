import type { Ref } from "react";

import { CONSENT_CLAUSES, CONSENT_INTRO, CONSENT_TITLE } from "@/lib/consent-terms";

export type ConsentDocumentData = {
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

/** The consent as a printable A4 sheet: shown before signing, after it, and rendered into the PDF. */
export function ConsentDocument({ data, signed, registrationId, ref }: { data: ConsentDocumentData; signed: boolean; registrationId?: string; ref?: Ref<HTMLDivElement> }) {
  return (
              <div
                ref={ref}
                style={{
                  width: 794, // A4 width @ ~96dpi
                  padding: "40px 48px",
                  background: "#ffffff",
                  color: "#0a0a0a",
                  fontFamily: "Arial, Helvetica, sans-serif",
                  fontSize: 12,
                  lineHeight: 1.5,
                  boxSizing: "border-box",
                }}
              >
                <h1 style={{ textAlign: "center", fontSize: 18, fontWeight: 800, margin: "0 0 20px" }}>
                  {CONSENT_TITLE}
                </h1>

                <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 16 }}>
                  <tbody>
                    {[
                      ["Ім'я та прізвище", data.full_name || "—"],
                      ["Дата народження", data.birth_date ? fmtDate(data.birth_date) : "—"],
                      ["Місто", data.city || "—"],
                      ["Електронна пошта", data.email || "—"],
                      ["Номер телефону", data.phone || "—"],
                      [
                        "Номер телефону та ім'я контактної особи на випадок екстреної ситуації",
                        [data.emergency_contact_phone, data.emergency_contact_name].filter(Boolean).join(", ") || "—",
                      ],
                      ["Спортивний захід (Захід)", data.event_title],
                      ["Дата проведення Заходу", fmtDate(data.event_date)],
                      ["Місце проведення Заходу", data.event_location || "повідомимо згодом"],
                    ].map(([k, v], i) => (
                      <tr key={i}>
                        <td
                          style={{
                            border: "1px solid #999",
                            padding: "8px 10px",
                            width: "42%",
                            fontWeight: 700,
                            verticalAlign: "top",
                          }}
                        >
                          {k}
                        </td>
                        <td style={{ border: "1px solid #999", padding: "8px 10px", verticalAlign: "top" }}>{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <p style={{ fontWeight: 700, margin: "14px 0 8px" }}>
                  {CONSENT_INTRO}
                </p>
                <ol style={{ paddingLeft: 22, margin: 0 }}>
                  {CONSENT_CLAUSES.map((c) => (
                    <li key={c.title} style={{ marginBottom: 10 }}>
                      <b>{c.title}</b> {c.text}
                    </li>
                  ))}
                </ol>

                <div style={{ marginTop: 32, display: "flex", justifyContent: "space-between", gap: 24 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ borderBottom: "1px solid #000", height: 24 }}>
                      {signed && (
                        <span style={{ fontStyle: "italic", fontSize: 11 }}>
                          {data.full_name} (електронний підпис)
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 11, marginTop: 4 }}>ПІДПИС УЧАСНИКА</div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ borderBottom: "1px solid #000", height: 24 }}>
                      {signed && (
                        <span style={{ fontSize: 11 }}>
                          {new Date(data.signed_at).toLocaleString("uk-UA")}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 11, marginTop: 4 }}>ДАТА</div>
                  </div>
                </div>

                {signed && (
                  <div
                    style={{
                      marginTop: 24,
                      padding: 10,
                      border: "1px solid #16a34a",
                      borderRadius: 4,
                      background: "#f0fdf4",
                      fontSize: 10,
                      color: "#14532d",
                    }}
                  >
                    <b>Електронне підтвердження згоди.</b> Документ підписано онлайн.
                    {data.signed_ip && <> IP-адреса: {data.signed_ip}.</>} Час:{" "}
                    {new Date(data.signed_at).toLocaleString("uk-UA")}. Версія: {data.consent_version}.
                    {registrationId ? <> Ідентифікатор реєстрації: {registrationId}.</> : null}
                  </div>
                )}
              </div>
  );
}

/** The sheet scaled down to the width it is given, so the whole document reads on a phone. */
export function ConsentDocumentPreview(props: { data: ConsentDocumentData; signed: boolean; registrationId?: string }) {
  return (
    <div className="border rounded-md bg-white overflow-hidden">
      <div
        style={{ width: 794, transform: "scale(var(--doc-scale, 1))", transformOrigin: "top left" }}
        ref={(el) => {
          if (!el) return;
          const parent = el.parentElement;
          const sheet = el.firstElementChild as HTMLElement | null;
          if (!parent || !sheet) return;
          const apply = () => {
            const scale = Math.min(1, parent.clientWidth / 794);
            el.style.setProperty("--doc-scale", String(scale));
            el.style.height = `${sheet.offsetHeight * scale}px`;
          };
          apply();
          const observer = new ResizeObserver(apply);
          observer.observe(parent);
          observer.observe(sheet);
          return () => observer.disconnect();
        }}
      >
        <ConsentDocument {...props} />
      </div>
    </div>
  );
}
