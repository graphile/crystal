select
  __compound_key__."person_id_1"::text as "0",
  __compound_key__."person_id_2"::text as "1"
from "c"."compound_key" as __compound_key__
where (
  __compound_key__."person_id_1" = $1::"int4"
)
order by __compound_key__."person_id_1" asc, __compound_key__."person_id_1" asc, __compound_key__."person_id_2" asc;

select
  __compound_key__."person_id_1"::text as "0",
  __compound_key__."person_id_2"::text as "1"
from "c"."compound_key" as __compound_key__
where (
  __compound_key__."person_id_1" = $1::"int4"
)
order by __compound_key__."person_id_1" desc, __compound_key__."person_id_1" desc, __compound_key__."person_id_2" desc;

select
  __person__."email" as "0"
from "c"."person" as __person__
order by __person__."email" asc
limit 1;