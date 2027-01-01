import os
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryFile


def prepare_database():
    name = os.getenv("DJANGO_DATABASE", "").strip() or "/data/db.sqlite3"
    if name.rstrip("/") == "/data":
        name = "/data/db.sqlite3"

    db = Path(name).absolute()
    os.environ["DJANGO_DATABASE"] = str(db)
    print(f"SQLite: {db}", flush=True)

    if db.is_dir():
        raise IsADirectoryError(f"DJANGO_DATABASE must point to a file: {db}")

    if os.geteuid() == 0:
        from pwd import getpwnam

        user = getpwnam("www-data")
        if db.parent == Path("/data"):
            db.parent.mkdir(exist_ok=True)
            files = [db.parent, db.with_name(".django_secret_key")]
            files.extend(Path(str(db) + suffix) for suffix in ("", "-wal", "-shm", "-journal"))
            for path in files:
                if path.is_symlink():
                    raise RuntimeError(f"Unexpected symlink: {path}")
                if path.exists() and path.stat().st_uid != user.pw_uid:
                    os.chown(path, user.pw_uid, user.pw_gid, follow_symlinks=False)

        os.setgroups([])
        os.setgid(user.pw_gid)
        os.setuid(user.pw_uid)

    with TemporaryFile(dir=db.parent):
        pass
    if db.exists():
        with db.open("r+b"):
            pass


try:
    prepare_database()
except OSError as error:
    sys.exit(f"SQLite storage error: {error}. Check DJANGO_DATABASE and mount /data read-write for www-data.")

for command in ("migrate", "collectstatic"):
    subprocess.run([sys.executable, "manage.py", command, "--noinput"], check=True)

os.execvp("supervisord", ["supervisord", "-c", "/etc/supervisord.conf"])
