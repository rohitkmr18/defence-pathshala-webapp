-- Staging only. Adds the Chemistry course to the store (20 Dec 2026), after the
-- chemistry-review curriculum and its media are loaded. Re-run store.sql's dp_learn_store and
-- free-lesson.sql's dp_learn_free first so both accept the 'chemistry' sku. Safe to re-run.
insert into dp_learn.product(sku, trailer)
values ('chemistry', 'c004ae4b9da3bb62bbf0fb6f057c968b0e225993a95ceb5551d691365b1bfece/upload-81782cda2df32d4f.mp4')
on conflict (sku) do update set trailer = excluded.trailer;
insert into dp_learn.included values ('chemistry', 'chemistry-review') on conflict do nothing;
