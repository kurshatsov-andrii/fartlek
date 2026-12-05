import { createFileRoute, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { listAdminPartners } from "@/lib/partners.functions";
import { pageHead } from "@/lib/route-head";
import AdminPartners from "@/pages/AdminPartners";

export const Route = createFileRoute("/_authenticated/admin/partners")({
  beforeLoad: async ({ context }) => {
    const { data, error } = await supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (error || !data) throw redirect({ to: "/" });
  },
  loader: () => listAdminPartners(),
  head: () => pageHead({ title: "Керування партнерами | Фартлек", description: "Адміністративне додавання та редагування партнерів Фартлек.", path: "/admin/partners", noindex: true }),
  component: function PartnerEditorRoute() { return <AdminPartners initialPartners={Route.useLoaderData()} />; },
});