-- Protected staging only. Preserve existing playable release and all started attempts.
-- Frozen v3 is a child of held v2. Only two independently sealed sets may be appended.
begin;
do $stage$
declare
 prior constant text := 'dp-sec-20261211-qa-v2';
 newer constant text := 'dp-sec-20261211-qa-v3';
 playable constant text := 'dp-sec-20261211-playable';
 base_seal constant text := '4215c88f39f38106077cf8b72ca1735aab9bcd1aaa277f3cfb76acb1e4b91604';
 seal constant text := 'dde31b74759f73671db964fdfa40c9aa909ef2d782d9327b208870dd5fdea4c3';
 x record; n integer:=0; added integer:=0; copies integer; reviewers integer; expected_count integer;
begin
 perform pg_advisory_xact_lock(hashtextextended('dp-sectional-playable-snapshot-v3',0));
 perform 1 from dp_sectional.release where release_id=prior and state='held' and source_lock_sha256=base_seal for share;
 if not found then raise exception 'Exact held parent not found'; end if;
 perform 1 from dp_sectional.release where release_id=playable and state='active' and source_lock_sha256=base_seal for update;
 if not found then raise exception 'Reviewer-only active parent not found'; end if;
 select count(*) into reviewers from dp_sectional.playable_preview_reviewers;
 if reviewers<>3 or exists(select 1 from dp_sectional.owned_attempt where release_id=playable and charged_coins<>0) then
   raise exception 'Expected reviewer-only zero-charge rehearsal';
 end if;

 for x in select s.content_sha256,jsonb_build_object('setId',s.set_id,'subject',s.subject,'topic',s.topic,'kind',s.kind,'slot',s.slot,
   'eligibleExams',to_jsonb(array(select e from unnest(s.eligible_exams) e order by e desc)),'questions',jsonb_agg(q.body order by q.position)) body
   from dp_sectional.fixed_set s join dp_sectional.set_question q using(release_id,set_id)
   where s.release_id=prior group by s.release_id,s.set_id having count(*)=25 order by s.set_id
 loop
   perform dp_sectional.import_held_set(newer,seal,x.content_sha256,x.body);
   n:=n+1;
 end loop;
 if n<>115 then raise exception 'Wrong parent set count'; end if;

 for x in select z.id,jsonb_build_object('setId',z.id,'subject',z.subject,'topic',z.subject,'kind','mixed','slot',z.slot,
   'eligibleExams',jsonb_build_array('CDS','CAPF'),'questions',b.payload->'questions') body
   from (values
    ('QF-BANKA-HIST-HF05',3,'1cd05440e61bac5992d2361fb2f6176b174a603449b626f772e151c297365b75','History',5),
    ('QF-PILOT-B01-BANKA-ECO-MX',2,'0ab833e9782871ecc941108b0130f54da73f368c1d2bac5738ebcdd64e7ef501','Economy',1)
   ) z(id,v,h,subject,slot)
   join dp_question_factory.batches b on (b.batch_id,b.version,b.content_sha256)=(z.id,z.v,z.h)
   where b.content_sha256=encode(sha256(convert_to(b.payload::text,'UTF8')),'hex')
    and exists(select 1 from dp_question_factory.reviews r where (r.batch_id,r.version,r.content_sha256,r.decision)=(z.id,z.v,z.h,'APPROVED'))
    and exists(select 1 from dp_question_factory.reviews r where (r.batch_id,r.version,r.content_sha256,r.decision)=(z.id,z.v,z.h,'VALIDATED'))
    and (select count(*) from dp_question_factory.batch_items i join dp_question_factory.questions q using(question_id,question_version)
         where (i.batch_id,i.version)=(z.id,z.v) and i.question_id=b.payload->'questions'->(i.position-1)->>'question_id'
         and q.content=b.payload->'questions'->(i.position-1))=25
 loop
   perform dp_sectional.import_held_set(newer,seal,encode(sha256(convert_to(x.body::text,'UTF8')),'hex'),x.body);
   added:=added+1;
 end loop;
 if added<>2 then raise exception 'Missing exact verified set'; end if;

 insert into dp_sectional.set_passage select newer,set_id,starter_ref,body,content_sha256 from dp_sectional.set_passage where release_id=prior on conflict do nothing;
 if (select count(*) from dp_sectional.fixed_set where release_id=newer)<>117
 or (select count(*) from dp_sectional.set_question where release_id=newer)<>2925
 or (select count(*) from dp_sectional.set_passage where release_id=newer)<>2 then raise exception 'Wrong held snapshot totals'; end if;

 -- Append exactly these new set IDs to the existing isolated rehearsal. Do not replace its release or history.
 insert into dp_sectional.fixed_set(release_id,set_id,subject,topic,kind,eligible_exams,slot,content_sha256)
   select playable,set_id,subject,topic,kind,eligible_exams,slot,content_sha256 from dp_sectional.fixed_set
   where release_id=newer and set_id in ('QF-BANKA-HIST-HF05','QF-PILOT-B01-BANKA-ECO-MX')
   on conflict (release_id,set_id) do nothing;
 insert into dp_sectional.set_question(release_id,set_id,position,question_id,body)
   select playable,set_id,position,'REVIEW_'||question_id,body from dp_sectional.set_question
   where release_id=newer and set_id in ('QF-BANKA-HIST-HF05','QF-PILOT-B01-BANKA-ECO-MX')
   on conflict (release_id,set_id,position) do nothing;

 select count(*) into copies
   from dp_sectional.set_question h join dp_sectional.set_question p
   on h.set_id=p.set_id and h.position=p.position and p.question_id='REVIEW_'||h.question_id and p.body=h.body
   join dp_sectional.fixed_set s on (s.release_id,s.set_id)=(h.release_id,h.set_id)
   join dp_sectional.fixed_set t on (t.release_id,t.set_id)=(p.release_id,p.set_id)
   where h.release_id=newer and p.release_id=playable
   and (s.subject,s.topic,s.kind,s.eligible_exams,s.slot,s.content_sha256)=(t.subject,t.topic,t.kind,t.eligible_exams,t.slot,t.content_sha256);
 select count(*) into expected_count from dp_sectional.set_question where release_id=playable;
 if copies<>2925 or expected_count<>2925 then raise exception 'Playable copy read-back failed'; end if;
end
$stage$;
commit;
