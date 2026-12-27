-- Staging only. Changes the course price checked by dp_learn_store from ₹299 to ₹199
-- (29900 to 19900 paise), to match COURSE_PRICE_PAISE in frontend/src/lib/learn/catalogue.ts.
-- Apply after store.sql. Existing purchases are unaffected.
do $price$
declare f regprocedure := 'public.dp_learn_store(text,uuid,text,text,text,integer)'::regprocedure;
begin
  execute replace(pg_get_functiondef(f), '29900', '19900');
end $price$;
