import { createFileRoute, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { listAdminGoPages } from "@/lib/go-pages.functions";
import { pageHead } from "@/lib/route-head";
import AdminGoPages from "@/pages/AdminGoPages";

export const Route = createFileRoute("/_authenticated/admin/go")({
  beforeLoad: async ({ context }) => {
    const { data, error } = await supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (error || !data) throw redirect({ to: "/" });
  },
  loader: () => listAdminGoPages(),
  head: () => pageHead({ title: "Сторінки ГО | Фартлек", description: "Адміністративне редагування сторінок розділу ГО.", path: "/admin/go", noindex: true }),
  component: function GoEditorRoute() { return <AdminGoPages initialPages={Route.useLoaderData()} />; },
});
