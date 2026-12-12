"""Real PostgreSQL/PostgREST acceptance. Only targets the fixed disposable Docker container."""
import argparse
import base64
from concurrent.futures import ThreadPoolExecutor
import hashlib
import hmac
import json
import os
from pathlib import Path
import subprocess
import time

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / "supabase/reconstruction/r1a1"
VERSION = "20261207171109"
MIGRATION = ROOT / f"supabase/pending/{VERSION}_r1a1_profile_role_hardening.sql"
CONTAINER = "r1a1-disposable"
PG = "/pg/usr/lib/postgresql/17/bin/psql"
PGREST = "/r1a1-tools/postgrest"
CURL = "/r1a1-tools/curl"
CLI = "/r1a1-cli/supabase"
RUNNER = "/tmp/r1a1-runner"
JWT_KEY = b"R1A1-disposable-synthetic-signing-key-only"
IDS = {n: str(n) * 8 + "-" + str(n) * 4 + "-4" + str(n) * 3
       + "-8" + str(n) * 3 + "-" + str(n) * 12 for n in range(1, 8)}
CHECKS = []
ENV = {"PATH": os.defpath + ":/usr/local/bin"}


def run(*args, source=None, expect=True):
    result = subprocess.run(args, input=source, capture_output=True, text=True, env=ENV, timeout=65)
    if expect and result.returncode:
        raise AssertionError(f"{Path(args[0]).name} failed: {result.stderr or result.stdout}")
    return result


def dc(*args, source=None, expect=True):
    return run("docker", "exec", "-i", CONTAINER, *args, source=source, expect=expect)


def sql(db, statement, expect=True):
    return dc(PG, "-X", "-qAt", "-v", "ON_ERROR_STOP=1", "-v", "VERBOSITY=verbose",
              "-h", "/tmp", "-U", "postgres", "-d", db, source=statement, expect=expect)


def gate(databases=("postgres",)):
    result = run("docker", "inspect", "--format", "{{json .HostConfig}}", CONTAINER)
    config = json.loads(result.stdout)
    assert config["NetworkMode"] == "none" and not config["PortBindings"]
    assert "/db" in config["Tmpfs"] and config["Tmpfs"]["/db"].endswith("size=256m")
    assert dc("ls", "/sys/class/net").stdout.split() == ["lo"]
    for db in databases:
        actual = sql(db, """select current_database(), current_user,
            current_setting('server_version_num')::int / 10000,
            current_setting('data_directory'), current_setting('listen_addresses'),
            inet_server_addr() is null;""").stdout.strip()
        assert actual == f"{db}|postgres|17|/db|127.0.0.1|t", actual
    for bin_path in (PG, PGREST, CLI):
        print(dc(bin_path, "--version").stdout.strip())



def prepare_fixtures():
    stage_ddl = "supabase/prelaunch/afcat/20261025233000_afcat_staging_role_guard.sql"
    nda_ddl = "supabase/prelaunch/nda/20261127130000_nda_onboarding.sql"
    onboarding_ddl = "supabase/migrations/20261003184207_atomic_onboarding.sql"
    fixture_source = "supabase/reconstruction/r1a1/profile-fixture.sql"
    for source in (stage_ddl, nda_ddl, onboarding_ddl, fixture_source):
        target = "/tmp/r1a1-src/" + source
        dc("mkdir", "-p", str(Path(target).parent))
        dc("sh", "-c", 'cat > "$1"', "_", target, source=(ROOT / source).read_text())

    sql("postgres", (FIXTURE / "roles.sql").read_text())
    for db, production in (("r1a1_staging", "false"), ("r1a1_production", "true")):
        sql("postgres", f"create database {db};")
        dc(PG, "-X", "-q", "-v", "ON_ERROR_STOP=1", "-v", f"production={production}",
           "-h", "/tmp", "-U", "postgres", "-d", db, "-f", "/tmp/r1a1-src/" + fixture_source)
    sql("postgres", "create database r1a1_rollback template r1a1_production;")
    dc("mkdir", "-p", RUNNER + "/supabase/migrations")
    dc(CLI, "--workdir", RUNNER, "init", "--force")


def check(label, condition):
    assert condition, label
    CHECKS.append(label)
    print("PASS", label, flush=True)


def snapshot(db):
    return json.loads(sql(db, (FIXTURE / "snapshot.sql").read_text()).stdout)


def signed(role="authenticated", subject=None, **claims):
    def encode(value):
        return base64.urlsafe_b64encode(value).rstrip(b"=")
    payload = {"role": role, "exp": int(time.time()) + 1800, **claims}
    if subject:
        payload["sub"] = subject
    body = encode(b'{"alg":"HS256","typ":"JWT"}') + b"." + encode(json.dumps(payload).encode())
    return (body + b"." + encode(hmac.digest(JWT_KEY, body, "sha256"))).decode()


def http(port, route, token=None, method="GET", body=None, prefer=None):
    args = [CURL, "--silent", "--show-error", "--max-time", "12", "--write-out", "\n%{http_code}",
            "--request", method]
    if token:
        args += ["--header", f"Authorization: Bearer {token}"]
    if prefer:
        args += ["--header", f"Prefer: {prefer}"]
    if body is not None:
        args += ["--header", "Content-Type: application/json", "--data", json.dumps(body)]
    raw = dc(*args, f"http://127.0.0.1:{port}/{route}").stdout
    data, status = raw.rsplit("\n", 1)
    return int(status), json.loads(data) if data else None


def upload_migration(extra=""):
    dc("sh", "-c", f"cat > {RUNNER}/supabase/migrations/{MIGRATION.name}", source=MIGRATION.read_text() + extra)


def migrate(db, expect=True):
    return dc("env", "PGSSLMODE=disable", CLI, "--workdir", RUNNER,
              "migration", "up", "--db-url",
              f"postgresql://postgres:r1a1-disposable-postgres@127.0.0.1:5432/{db}?sslmode=disable",
              expect=expect)


def ledger(db):
    return sql(db, f"select count(*) from supabase_migrations.schema_migrations where version='{VERSION}';").stdout.strip()


def rollback_checks(evidence):
    db = "r1a1_rollback"
    original = snapshot(db)
    sql(db, "create role r1a1_extra nologin; grant update on public.profiles to r1a1_extra; grant r1a1_extra to authenticated;")
    rejected = migrate(db, expect=False)
    check("inherited role rejected with no ledger record", rejected.returncode != 0
          and "Unexpected API role attributes or outbound membership" in rejected.stderr and ledger(db) == "0")
    sql(db, "revoke r1a1_extra from authenticated; revoke update on public.profiles from r1a1_extra; drop role r1a1_extra;")
    check("membership failure left original schema and data", snapshot(db) == original)

    sql(db, "alter table public.profiles disable trigger prevent_role_change_trigger;")
    rejected = migrate(db, expect=False)
    check("disabled trigger rejected", rejected.returncode != 0 and "Unexpected profile role or signup trigger" in rejected.stderr)
    sql(db, "alter table public.profiles enable trigger prevent_role_change_trigger;")

    # Inject a late failure outside the DO block to test the CLI batch boundary.
    upload_migration("\nselect 1/0;\n")
    rejected = migrate(db, expect=False)
    (evidence / "rollback-cli.log").write_text(rejected.stdout + rejected.stderr)
    upload_migration()
    check("CLI batch rollback restored grants, guard, rows and ledger", rejected.returncode != 0
          and "division by zero" in rejected.stderr and ledger(db) == "0" and snapshot(db) == original)

    holder = subprocess.Popen(
        ["docker", "exec", CONTAINER, PG, "-X", "-qAt", "-h", "/tmp", "-U", "postgres",
         "-d", db, "-c", "begin; lock table public.profiles in access exclusive mode; select pg_sleep(7); rollback;"],
        stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True, env=ENV,
    )
    try:
        for _ in range(50):
            held = sql(db, """select count(*) from pg_locks
                where relation='public.profiles'::regclass and granted and mode='AccessExclusiveLock';""").stdout.strip()
            if held == "1":
                break
            time.sleep(0.1)
        else:
            raise AssertionError("Did not acquire the synthetic contention lock")
        start = time.monotonic()
        rejected = migrate(db, expect=False)
        elapsed = time.monotonic() - start
        (evidence / "lock-timeout.log").write_text(f"{elapsed:.2f} s\n{rejected.stdout}{rejected.stderr}")
        check("migration timed out on the contested lock", rejected.returncode != 0
              and "lock timeout" in rejected.stderr and 2.5 <= elapsed < 6)
    finally:
        holder.communicate(timeout=10)
    check("lock timeout left schema and ledger intact", snapshot(db) == original and ledger(db) == "0")

    # Additional disposable drift fixture. Reported hosted column ACLs were absent.
    sql(db, """grant update(full_name) on public.profiles to authenticated;
               grant references(id) on public.profiles to public;
               grant update(full_name) on public.profiles_with_exams to authenticated;""")
    prior = snapshot(db)
    migrate(db)
    repaired = snapshot(db)
    check("residual profile and view column grants removed", sum(
        1 for entry in prior["columns"] if entry["explicit_acl"] is not None) > 0 and all(
        not entry["granted"] for entry in repaired["columns"]
        if entry["caller"] in ("anon", "authenticated") and entry["p"] in ("UPDATE", "REFERENCES")))
    (evidence / "residual-before.json").write_text(json.dumps(prior, indent=2))
    (evidence / "residual-after.json").write_text(json.dumps(repaired, indent=2))



def role_sql(db, role, query, subject=None, expect=True):
    claims = f"set local request.jwt.claim.sub = '{subject}';" if subject else ""
    return sql(db, f"begin; set local role {role}; set local request.jwt.claim.role = '{role}'; "
                   f"{claims} {query}; rollback;", expect=expect)


def sql_checks(db, production):
    own = IDS[1]
    check(f"{db} learner own read in SQL", role_sql(db, "authenticated", "select id from public.profiles", own).stdout.strip() == own)
    check(f"{db} learner cross-account read empty", not role_sql(
        db, "authenticated", f"select id from public.profiles where id='{IDS[2]}'", own).stdout.strip())
    denied = [
        ("anon SELECT", "anon", "select * from public.profiles"),
        ("learner INSERT", "authenticated", f"insert into public.profiles (id) values ('{IDS[7]}')"),
        ("learner UPSERT", "authenticated", f"insert into public.profiles (id) values ('{own}') on conflict(id) do update set full_name='Synthetic'"),
        ("learner UPDATE", "authenticated", "update public.profiles set full_name='Synthetic'"),
        ("learner role UPDATE", "authenticated", "update public.profiles set role='admin'"),
        ("learner completion UPDATE", "authenticated", "update public.profiles set onboarding_completed=true"),
        ("learner ID UPDATE", "authenticated", f"update public.profiles set id='{IDS[7]}'"),
        ("learner DELETE", "authenticated", "delete from public.profiles"),
        ("learner TRUNCATE", "authenticated", "truncate public.profiles"),
    ]
    for label, role, query in denied:
        result = role_sql(db, role, query, own, expect=False)
        check(f"{db} {label} denied by SQL privileges", result.returncode != 0 and "42501" in result.stderr)

    if production:
        result = role_sql(db, "authenticated", "select id from public.profiles_with_exams", own)
        check(f"{db} SQL invoker view exposes only the caller row", result.stdout.strip() == own)
        acl = role_sql(db, "authenticated",
                       "select has_table_privilege(current_user, 'public.profiles_with_exams', 'UPDATE')", own)
        result = role_sql(db, "authenticated", "update public.profiles_with_exams set full_name='Synthetic'",
                          own, expect=False)
        check(f"{db} SQL view update rejected and no UPDATE grant remains",
              acl.stdout.strip() == "f" and result.returncode != 0 and "55000" in result.stderr
              and "cannot update view" in result.stderr)

    # Exercise the guard on an isolated nullable row, independent of the profiles ACL and NOT NULL check.
    rejected = sql(db, """begin;
        create temporary table guard_probe(role text);
        create trigger guard_probe before update on guard_probe for each row execute function public.prevent_role_change();
        insert into guard_probe values ('student');
        update guard_probe set role = null;
        rollback;""", expect=False)
    check(f"{db} guard rejects a null transition independently", rejected.returncode != 0
          and "42501" in rejected.stderr and "Role changes are not allowed" in rejected.stderr)


def api_checks(db, port, production, role_rows):
    anon = signed("anon")
    learner, second, admin, user_meta, app_meta, removed = [
        signed(subject=IDS[i], **({"user_metadata": {"role": "admin"}} if i == 4 else
                                  {"app_metadata": {"role": "admin"}} if i == 5 else {}))
        for i in range(1, 7)]
    machine = signed("service_role")
    path = "profiles?select=id,role,onboarding_completed"
    check(f"{db} HTTP anons denied with and without signed anon JWT",
          all(http(port, path, token)[0] in (401, 403) for token in (None, anon)))
    mode_tokens = {"learner": learner, "second": second, "admin": admin, "user_metadata": user_meta,
                   "app_metadata": app_meta, "removed": removed}
    for i, (label, token) in enumerate(mode_tokens.items(), 1):
        status, rows = http(port, path, token)
        expected_role = "admin" if production and i == 3 else "student"
        check(f"{db} HTTP {label} receives only own persisted role",
              status == 200 and len(rows) == 1 and rows[0]["id"] == IDS[i] and rows[0]["role"] == expected_role)
        role_rows.append({"fixture": db, "label": label, "id": IDS[i], "profile": rows[0]})
    check(f"{db} HTTP cross-user read empty", http(port, path + "&id=eq." + IDS[2], learner) == (200, []))
    check(f"{db} HTTP service reads across accounts", len(http(port, path, machine)[1]) == 6)

    requests = [
        ("INSERT", "POST", "profiles", {"id": IDS[7]}, None),
        ("UPSERT", "POST", "profiles?on_conflict=id", {"id": IDS[1], "full_name": "Synthetic"}, "resolution=merge-duplicates"),
        ("UPDATE", "PATCH", "profiles?id=eq." + IDS[1], {"full_name": "Synthetic"}, None),
        ("role UPDATE", "PATCH", "profiles?id=eq." + IDS[1], {"role": "admin"}, None),
        ("completion UPDATE", "PATCH", "profiles?id=eq." + IDS[1], {"onboarding_completed": True}, None),
        ("id UPDATE", "PATCH", "profiles?id=eq." + IDS[1], {"id": IDS[7]}, None),
        ("DELETE", "DELETE", "profiles?id=eq." + IDS[1], None, None),
    ]
    for name, method, route, body, prefer in requests:
        status, payload = http(port, route, learner, method, body, prefer)
        check(f"{db} HTTP learner {name} denied",
              status in (403, 404, 405) and payload.get("code") in ("42501", "PGRST204", "PGRST205"))
    check(f"{db} HTTP preference own-read retained", http(port, "user_exam_preferences?select=exam", second) == (200, [{"exam": "NDA"}]))

    view = "profiles_with_exams?select=id,target_exams"
    if production:
        check(f"{db} HTTP invoker view reads own row only",
              http(port, view, second) == (200, [{"id": IDS[2], "target_exams": ["NDA"]}])
              and http(port, view + "&id=eq." + IDS[1], second) == (200, [])
              and http(port, view, anon)[0] in (401, 403))
        check(f"{db} HTTP view mutation denied", http(port, "profiles_with_exams?id=eq." + IDS[1], learner,
                                                       "PATCH", {"full_name": "Synthetic"})[0] >= 400)
    else:
        check(f"{db} optional view remains absent", http(port, view, learner)[0] == 404)

    complete = "rpc/complete_onboarding"
    edit = "rpc/update_preparation_profile"
    data = {"p_full_name": "Synthetic setup", "p_target_year": 2029, "p_target_exams": ["NDA"]}
    for label, token in (("anonymous", anon), ("service", machine)):
        check(f"{db} {label} lacks learner RPC execute", http(port, complete, token, "POST", data)[0] in (401, 403, 404))
    check(f"{db} private RPC not exposed", http(port, "rpc/save_preparation_profile", learner, "POST", data)[0] == 404)
    check(f"{db} HTTP NDA exclusivity", http(port, complete, learner, "POST",
                                             {**data, "p_target_exams": ["NDA", "CDS"]})[0] == 400)
    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(lambda name: http(port, complete, learner, "POST", {**data, "p_full_name": name}),
                                ("Concurrent fixture one", "Concurrent fixture two")))
    check(f"{db} concurrent onboarding converges on one committed result",
          results[0] == results[1] and results[0][0] == 200
          and results[0][1]["target_exams"] == ["NDA"] and results[0][1]["onboarding_completed"])
    status, result = http(port, edit, learner, "POST", {**data, "p_full_name": "Synthetic edit", "p_target_exams": ["AFCAT"]})
    check(f"{db} HTTP profile edit persists", status == 200 and result["full_name"] == "Synthetic edit"
          and http(port, "user_exam_preferences?select=exam", learner) == (200, [{"exam": "AFCAT"}]))

    # Test the real signup trigger without exposing an Auth API in this fixture.
    sql(db, f"""insert into auth.users(id, raw_user_meta_data, raw_app_meta_data)
                values ('{IDS[7]}','{{"role":"admin"}}','{{"role":"admin"}}');""")
    check(f"{db} signup defaults to student through HTTP read",
          http(port, path, signed(subject=IDS[7]))[1][0]["role"] == "student")

    actor = IDS[3] if production else IDS[6]
    saved_bearer = admin if production else removed
    for expected_role in (("student",) if production else ("admin", "student")):
        status, changed = http(port, f"profiles?id=eq.{actor}", machine, "PATCH",
                               {"role": expected_role}, "return=representation")
        check(f"{db} approved service operation sets fixture role {expected_role}",
              status == 200 and changed[0]["role"] == expected_role)
        rows = http(port, path, saved_bearer)[1]
        check(f"{db} same human token observes updated database role", rows[0]["role"] == expected_role)
        role_rows.append({"fixture": db, "label": "after_service_" + expected_role, "id": actor, "profile": rows[0]})


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("evidence", type=Path)
    parser.add_argument("--prepare", action="store_true", help="Populate a fresh verified disposable cluster")
    args = parser.parse_args()
    evidence = args.evidence
    evidence.mkdir(parents=True, exist_ok=True)
    gate()
    if args.prepare:
        prepare_fixtures()
    gate(("r1a1_staging", "r1a1_production", "r1a1_rollback"))
    upload_migration()
    rollback_checks(evidence)
    role_rows = []
    for db, port, production in (("r1a1_staging", 4101, False), ("r1a1_production", 4102, True)):
        before = snapshot(db)
        (evidence / f"{db}-before.json").write_text(json.dumps(before, indent=2))
        log = f"/tmp/{db}-postgrest.log"
        dc("sh", "-c", """log=$1; shift; "$@" > "$log" 2>&1 < /dev/null &""", "_", log,
           "env", "-i", "PATH=/usr/bin:/bin",
           f"PGRST_DB_URI=postgres://r1a1_authenticator:r1a1-local-authenticator@127.0.0.1:5432/{db}",
           "PGRST_DB_SCHEMAS=public", "PGRST_DB_ANON_ROLE=anon",
           f"PGRST_JWT_SECRET={JWT_KEY.decode()}", "PGRST_SERVER_HOST=127.0.0.1",
           f"PGRST_SERVER_PORT={port}", PGREST)
        for _ in range(100):
            if "Schema cache loaded" in dc("cat", log).stdout:
                break
            time.sleep(0.1)
        else:
            raise AssertionError(dc("cat", log).stdout)
        first_count = dc("cat", log).stdout.count("Schema cache loaded")
        applied = migrate(db)
        (evidence / f"{db}-migration.log").write_text(applied.stdout + applied.stderr)
        after = snapshot(db)
        (evidence / f"{db}-after.json").write_text(json.dumps(after, indent=2))
        check(f"{db} role counts, profile rows and preferences unchanged",
              all(before[key] == after[key] for key in ("roles", "profile_fingerprint", "preferences_fingerprint")))
        for key in ("table", "columns"):
            check(f"{db} trusted service and owner {key} rights preserved",
                  [{k: v for k, v in r.items() if k != "explicit_acl"} for r in before[key]
                   if r["caller"] in ("postgres", "service_role")] ==
                  [{k: v for k, v in r.items() if k != "explicit_acl"} for r in after[key]
                   if r["caller"] in ("postgres", "service_role")])
        check(f"{db} column ACLs removed and least privilege effective",
              all(r["granted"] == (r["caller"] == "authenticated" and r["p"] == "SELECT") and not r["grantable"]
                  and (r.get("explicit_acl") is None)
                  for key in ("table", "columns") for r in after[key] if r["caller"] in ("anon", "authenticated")))
        rerun = migrate(db)
        check(f"{db} migration recorded once and CLI rerun skips",
              ledger(db) == "1" and "Applying migration" not in rerun.stdout + rerun.stderr and snapshot(db) == after)
        sql(db, MIGRATION.read_text())
        check(f"{db} raw SQL same-state rerun safe", snapshot(db) == after)
        for _ in range(100):
            logs = dc("cat", log).stdout
            if logs.count("Schema cache loaded") > first_count:
                break
            time.sleep(0.1)
        check(f"{db} running PostgREST refreshed its schema cache", logs.count("Schema cache loaded") > first_count)
        (evidence / f"{db}-postgrest.log").write_text(logs)
        sql_checks(db, production)
        api_checks(db, port, production, role_rows)
    (evidence / "live-role-results.json").write_text(json.dumps(role_rows, indent=2))
    (evidence / "checks.json").write_text(json.dumps(CHECKS, indent=2))
    print(f"{len(CHECKS)} PostgreSQL/PostgREST checks passed")


if __name__ == "__main__":
    main()
