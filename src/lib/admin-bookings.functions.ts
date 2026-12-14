import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { setResponseHeader } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getAdminBookings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const { data: isAdmin, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleError || !isAdmin) throw new Error("Admin access is required to view sessions.");
    const { data, error } = await context.supabase.from("bookings")
      .select("id, full_name, organisation, email, project_type, starts_at, ends_at, status")
      .order("starts_at", { ascending: false });
    if (error) throw new Error("Sessions could not be loaded. Please try again.");
    return data;
  });

export const adminBookingsOptions = () => queryOptions({
  queryKey: ["admin-bookings"], queryFn: () => getAdminBookings(), staleTime: 0,
});