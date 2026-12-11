-- Staging-only snapshot extension; never activates a release or migrates production.
begin;
do $$ declare prior constant text := 'dp-sec-20261211-qa'; newer constant text := 'dp-sec-20261211-qa-v2'; seal constant text := '4215c88f39f38106077cf8b72ca1735aab9bcd1aaa277f3cfb76acb1e4b91604'; x record; n int:=0; added int:=0;
begin
perform 1 from dp_sectional.release where release_id=prior and state='held' and source_lock_sha256='6343e0fc5608a31db84ff725ec4c9370b1835f8aa5fd7c174bb3e0fabfedfeea' for share;
if not found then raise exception 'Expected exact held parent'; end if;
for x in select s.content_sha256, jsonb_build_object('setId',s.set_id,'subject',s.subject,'topic',s.topic,'kind',s.kind,'slot',s.slot,
  'eligibleExams',to_jsonb(array(select e from unnest(s.eligible_exams) e order by e desc)),'questions',jsonb_agg(q.body order by q.position)) body
  from dp_sectional.fixed_set s join dp_sectional.set_question q using(release_id,set_id)
  where s.release_id=prior group by s.release_id,s.set_id having count(*)=25 order by s.set_id
loop
  perform dp_sectional.import_held_set(newer,seal,x.content_sha256,x.body);
  n:=n+1;
end loop;
if n<>111 then raise exception 'Wrong held parent set count'; end if;
for x in select jsonb_build_object('setId',z.id,'subject',z.subject,'topic',z.subject,'kind','mixed','slot',z.slot,
    'eligibleExams',jsonb_build_array('CDS','CAPF'),'questions',b.payload->'questions') body
  from (values ('QF-BANKA-HIST-HF03',4,'0afbdf6dad6cbc1e488ca02091eb0fbd143b1aca590057c9274bd8031e86acd7','History',3),('QF-BANKA-HIST-HF04',2,'09f72752e7994b4df6ffd897fd8c4b2d4118a3f81f3e6d1284398dd6e11ea203','History',4),('QF-PILOT-B08-BANKA-POL-MX',3,'cacb5e70a2d6ed3904ce3b99fa787907f179c0728cea21f9a126e4b3fd0fb10d','Polity',8),('QF-PILOT-B08-BANKA-SNT-MX',3,'1a83bd192b45cae29edbb63595a350261ddf45e1023d797d9f1ed8e8026ac931','Science & Technology',8)) z(id,v,h,subject,slot)
  join dp_question_factory.batches b on (b.batch_id,b.version,b.content_sha256)=(z.id,z.v,z.h)
  where b.content_sha256=encode(sha256(convert_to(b.payload::text,'UTF8')),'hex')
  and exists(select 1 from dp_question_factory.reviews r where (r.batch_id,r.version,r.content_sha256,r.decision)=(z.id,z.v,z.h,'APPROVED'))
  and exists(select 1 from dp_question_factory.reviews r where (r.batch_id,r.version,r.content_sha256,r.decision)=(z.id,z.v,z.h,'VALIDATED'))
  and (select count(*) from dp_question_factory.batch_items i join dp_question_factory.questions q using(question_id,question_version) where (i.batch_id,i.version)=(z.id,z.v) and q.content=b.payload->'questions'->(i.position-1))=25
loop
  perform dp_sectional.import_held_set(newer,seal,encode(sha256(convert_to(x.body::text,'UTF8')),'hex'),x.body);
  added:=added+1;
end loop;
if added<>4 then raise exception 'New candidate set count mismatch'; end if;
insert into dp_sectional.set_passage select newer,set_id,starter_ref,body,content_sha256 from dp_sectional.set_passage where release_id=prior
on conflict do nothing;
if (select count(*) from dp_sectional.set_passage where release_id=newer)<>2 or
   (select count(*) from dp_sectional.set_question where release_id=newer)<>2875 then raise exception 'Held bundle incomplete'; end if;
end $$;
commit;
