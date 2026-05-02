alter table public.gardens
add column if not exists bed_view_mode text not null default 'visual'
check (bed_view_mode in ('visual', 'info'));

update public.gardens
set bed_view_mode = 'visual'
where bed_view_mode is null;
