INSERT INTO public.date_overrides(day, kind)
SELECT DISTINCT a.day, 'open'
FROM public.availability_slots a
LEFT JOIN public.date_overrides d ON d.day = a.day
WHERE d.day IS NULL
ON CONFLICT (day) DO NOTHING;
