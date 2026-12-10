-- Disposable cluster only. Roles are shared by both fixture databases.
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create role r1a1_authenticator noinherit login password 'r1a1-local-authenticator';
grant anon, authenticated, service_role to r1a1_authenticator;
