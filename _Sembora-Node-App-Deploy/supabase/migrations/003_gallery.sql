create function public.set_property_gallery(listing_id text,urls text[]) returns void language plpgsql security definer set search_path='' as $$
declare photo text; i integer:=0;
begin
 if not public.is_admin() then raise exception 'Forbidden' using errcode='42501'; end if;
 if cardinality(urls)>12 then raise exception 'Maximum 12 gallery photos'; end if;
 if not exists(select 1 from public.properties where id=listing_id) then raise exception 'Listing not found'; end if;
 foreach photo in array urls loop
  if photo !~ '^https://' then raise exception 'HTTPS photo required'; end if;
 end loop;
 delete from public.property_images where property_id=listing_id;
 foreach photo in array urls loop
  insert into public.property_images(property_id,url,position)values(listing_id,photo,i);
  i:=i+1;
 end loop;
end $$;
revoke all on function public.set_property_gallery(text,text[]) from public,anon;
grant execute on function public.set_property_gallery(text,text[]) to authenticated;
