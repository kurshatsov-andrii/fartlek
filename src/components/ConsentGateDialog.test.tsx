// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/contexts/AppContext", () => ({ useApp: () => ({ lang: "uk" }) }));
vi.mock("@/integrations/supabase/client", () => {
  const query = { select: () => query, eq: () => query, order: () => query, limit: () => query, maybeSingle: async () => ({ data: null }) };
  return { supabase: { from: () => query } };
});

import { ConsentGateDialog } from "./ConsentGateDialog";

class Observer { observe() {} disconnect() {} unobserve() {} }
vi.stubGlobal("ResizeObserver", Observer);

afterEach(cleanup);

function open(onConfirm = vi.fn()) {
  render(
    <ConsentGateDialog
      open
      onOpenChange={() => {}}
      userId="user"
      participant={{ fullName: "Олена Бігун", birthDate: "1990-01-01", city: "Харків", email: "o@example.org", phone: null }}
      event={{ title: "Тестовий забіг", date: "2027-05-01", location: "Харків" }}
      confirmLabel="Підписати Згоду й зареєструватися"
      busy={false}
      onConfirm={onConfirm}
    />,
  );
  return onConfirm;
}

describe("consent before registration on the event page", () => {
  it("shows the consent for the participant and keeps registration locked until it is ticked", () => {
    const onConfirm = open();
    expect(screen.getByText("ЗГОДА НА УЧАСТЬ У СПОРТИВНОМУ ЗАХОДІ")).toBeTruthy();
    expect(screen.getByText("Тестовий забіг")).toBeTruthy();
    const confirm = screen.getByRole("button", { name: "Підписати Згоду й зареєструватися" }) as HTMLButtonElement;
    expect(confirm.disabled).toBe(true);
    fireEvent.click(confirm);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("a ticked consent without an emergency contact does not register", () => {
    const onConfirm = open();
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "Підписати Згоду й зареєструватися" }));
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toContain("контактної особи");
  });

  it("a ticked consent with an emergency contact goes on to registration", () => {
    const onConfirm = open();
    fireEvent.change(screen.getByLabelText("Ім'я контактної особи"), { target: { value: "Ігор" } });
    fireEvent.change(screen.getByLabelText("Телефон контактної особи"), { target: { value: "+380501112233" } });
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "Підписати Згоду й зареєструватися" }));
    expect(onConfirm).toHaveBeenCalledWith({ name: "Ігор", phone: "+380501112233" });
  });
});
