import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";

const dateRangeSchema = z.object({
  startDay: z.iso.date(),
  endDay: z.iso.date(),
}).refine(({ startDay, endDay }) => startDay <= endDay, "Invalid date range.");

const dateStateSchema = z.object({
  day: z.iso.date(),
  isOpen: z.boolean(),
});

const slotSchema = z.object({
  id: z.uuid().optional(),
  day: z.iso.date(),
  startsAt: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
  endsAt: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
}).refine(({ startsAt, endsAt }) => startsAt < endsAt, "End time must be after start time.");

const slotIdSchema = z.object({ id: z.uuid() });
const bookingsOpenSchema = z.object({ open: z.boolean() });

type AdminContext = {
  supabase: SupabaseClient<Database>;
  userId: string;
};

async function assertAdmin(context: AdminContext) {
  const { data: isAdmin, error } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (error || !isAdmin) throw new Error("Admin access is required to manage availability.");
}

export const getAdminAvailability = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => dateRangeSchema.parse(input))
  .handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    await assertAdmin(context);
    const [settings, dates, slots] = await Promise.all([
      context.supabase.from("booking_settings").select("bookings_open").eq("id", 1).single(),
      context.supabase.from("date_overrides").select("day, kind").gte("day", data.startDay).lte("day", data.endDay).order("day"),
      context.supabase.from("availability_slots").select("id, day, starts_at, ends_at").gte("day", data.startDay).lte("day", data.endDay).order("day").order("starts_at"),
    ]);
    if (settings.error || dates.error || slots.error || !settings.data) {
      throw new Error("Availability could not be loaded. Please try again.");
    }
    return {
      bookingsOpen: settings.data.bookings_open,
      dates: dates.data,
      slots: slots.data,
    };
  });

export const setAdminBookingsOpen = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => bookingsOpenSchema.parse(input))
  .handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    await assertAdmin(context);
    const { error } = await context.supabase.from("booking_settings")
      .update({ bookings_open: data.open })
      .eq("id", 1)
      .select("id")
      .single();
    if (error) throw new Error("Booking availability could not be updated. Please try again.");
    return { ok: true as const };
  });

export const setAdminAvailabilityDate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => dateStateSchema.parse(input))
  .handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    await assertAdmin(context);
    const { data: existing, error: lookupError } = await context.supabase
      .from("date_overrides").select("day").eq("day", data.day).maybeSingle();
    if (lookupError) throw new Error("Date availability could not be updated. Please try again.");

    const kind = data.isOpen ? "open" : "blocked";
    if (existing) {
      const { error } = await context.supabase.from("date_overrides").update({ kind }).eq("day", data.day);
      if (error) throw new Error("Date availability could not be updated. Please try again.");
    } else {
      const { error } = await context.supabase.from("date_overrides").insert({ day: data.day, kind });
      if (error) throw new Error("Date availability could not be updated. Please try again.");
    }
    return { ok: true as const };
  });

export const saveAdminAvailabilitySlot = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => slotSchema.parse(input))
  .handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    await assertAdmin(context);
    const { error: publishError } = await context.supabase.from("date_overrides")
      .upsert({ day: data.day, kind: "open" }, { onConflict: "day", ignoreDuplicates: true });
    if (publishError) throw new Error("Availability date could not be published. Please try again.");

    const result = data.id
      ? await context.supabase.from("availability_slots").update({
          day: data.day,
          starts_at: data.startsAt,
          ends_at: data.endsAt,
        }).eq("id", data.id).select("id").single()
      : await context.supabase.from("availability_slots").insert({
          day: data.day,
          starts_at: data.startsAt,
          ends_at: data.endsAt,
        }).select("id").single();
    if (result.error?.code === "23P01" || result.error?.code === "23505") {
      throw new Error("That time overlaps or duplicates another availability slot.");
    }
    if (result.error) throw new Error("Availability slot could not be saved. Please try again.");
    return { ok: true as const };
  });

export const deleteAdminAvailabilitySlot = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => slotIdSchema.parse(input))
  .handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    await assertAdmin(context);
    const { data: removed, error } = await context.supabase.from("availability_slots").delete().eq("id", data.id).select("id").maybeSingle();
    if (error || !removed) throw new Error("Availability slot could not be removed. Please try again.");
    return { ok: true as const };
  });
