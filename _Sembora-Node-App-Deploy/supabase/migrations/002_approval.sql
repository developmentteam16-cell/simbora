-- Atomic approval: approval creates a non-public draft and never copies private owner data.
create function public.approve_submission(submission_id uuid) returns text language plpgsql security definer set search_path='' as $$
declare s public.seller_submissions; new_id text;
begin
 if not public.is_admin() then raise exception 'Forbidden' using errcode='42501'; end if;
 select * into s from public.seller_submissions where id=submission_id for update;
 if not found then raise exception 'Submission not found'; end if;
 if s.review_status='Approved' then return s.property_id; end if;
 if s.review_status<>'Pending Review' then raise exception 'Submission is not pending'; end if;
 insert into public.properties(title,locality,city,state,district,type,price,area,unit,description,amenities,published)
 values(s.payload->>'title',s.payload->>'location',s.payload->>'city',s.payload->>'state',coalesce(s.payload->>'district',''),s.payload->>'type',(s.payload->>'price')::numeric,(s.payload->>'area')::numeric,s.payload->>'unit',s.payload->>'requirements',string_to_array(s.payload->>'amenities',','),false) returning id into new_id;
 update public.seller_submissions set review_status='Approved',property_id=new_id where id=submission_id;
 return new_id;
end $$;
revoke all on function public.approve_submission(uuid) from public,anon;
grant execute on function public.approve_submission(uuid) to authenticated;
