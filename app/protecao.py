"""Verificação local do índice, dos objetos a enviar e dos arquivos de distribuição."""
from pathlib import Path
import hashlib
import os
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
if ROOT.name == "app":
    ROOT = ROOT.parent
POLICY = "private-patterns"
FORBIDDEN = {".agents", ".codex", ".claude", ".cursor", "skills",
             "skill.md", "agents.md", "claude.md", ".env"}
PRIVATE_KEY = re.compile(rb"-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----"
                         rb"|gh[pousr]_[a-zA-Z0-9]{32,}|github_pat_[a-zA-Z0-9_]{67,}"
                         rb"|sk-(?:proj-)?[a-zA-Z0-9_-]{39,}|AKIA[A-Z0-9]{16}")
SKILL = re.compile(rb"(?im)^---\r?\n(?:[^\n]*\n){0,6}name:\s*[^\n]+\n"
                   rb"(?:[^\n]*\n){0,6}description:|[.](?:agents|codex|claude)[/\\]skills[/\\]")
# Identificadores de interface proibidos, sem publicar o nome no código.
BLOCKED_UI = {"25aeba01ef427be0fa2970c18397df694c747f65ed9729830929e1231508047a"}


def git(*args, data=None):
    return subprocess.check_output(["git", *args], cwd=ROOT, input=data)


def local_policy():
    if not (ROOT / ".git").exists():
        return None
    folder = Path(os.fsdecode(git("rev-parse", "--git-common-dir").strip()))
    return ROOT / folder / "info" / POLICY


class Guard:
    def __init__(self):
        path = local_policy()
        terms = [] if not path or not path.exists() else path.read_bytes().splitlines()
        terms += [s.encode() for s in os.getenv("PROJECT_PRIVATE_TERMS", "").splitlines()]
        self.terms = [s.lower().strip() for s in terms if s.strip()]
        self.copies = set()
        for parent in (".agents", ".codex"):
            for folder in (Path.home() / parent / "skills").glob("*"):
                if folder.name.startswith(".") or not (folder / "SKILL.md").is_file():
                    continue
                for p in folder.rglob("*"):
                    if p.suffix.lower() in {".md", ".yaml", ".css", ".html", ".py", ".js", ".sh"} and p.is_file() and p.stat().st_size < 2_000_000:
                        self.copies.add(self.digest(p.read_bytes()))

    @staticmethod
    def digest(content):
        return hashlib.sha256(re.sub(rb"\s+", b"", content)).digest()

    def path(self, name):
        parts = name.replace("\\", "/").lower().split("/")
        if (FORBIDDEN.intersection(parts) or parts[-1].startswith(".env.")
                or parts[-1].endswith((".pem", ".key", ".pfx", ".p12", ".bundle", ".private", ".local"))
                or any(term in name.lower().encode() for term in self.terms)):
            raise ValueError("Caminho privado bloqueado: " + name)

    def check(self, name, content):
        self.path(name)
        if b"\0" in content[:1024]:
            if content.startswith((b"\xff\xfe", b"\xfe\xff")):
                content = content.decode("utf-16").encode()
            else:
                return
        lower = content.lower()
        if any(term in lower for term in self.terms) or PRIVATE_KEY.search(content) or SKILL.search(content):
            raise ValueError("Possível conteúdo privado: " + name)
        if b"-ui" in lower and any(hashlib.sha256(token).hexdigest() in BLOCKED_UI
                                 for token in re.findall(rb"\b[a-z0-9_]{1,64}-ui\b", lower)):
            raise ValueError("Identificador reservado: " + name)
        if len(content) < 2_000_000 and self.digest(content) in self.copies:
            raise ValueError("Cópia de arquivo local de assistente: " + name)


def check_files(files):
    guard = Guard()
    for name, content in files.items():
        guard.check(name, content)


def objects_for_push(lines):
    tips, old = set(), set()
    for line in lines:
        _, new, _, remote = line.split()
        if not new.strip(b"0"):
            continue
        tips.add(new)
        if remote.strip(b"0") and subprocess.run(
                ["git", "cat-file", "-e", remote.decode()], cwd=ROOT).returncode == 0:
            old.add(remote)
    if not tips:
        return
    revisions = list(tips) + [b"^" + oid for oid in old]
    for row in git("rev-list", "--objects", "--stdin", data=b"\n".join(revisions)+b"\n").splitlines():
        oid, _, path = row.partition(b" ")
        yield oid, os.fsdecode(path or oid[:12])


def index_entries(staged):
    changed = None
    if staged:
        changed = set(git("diff", "--cached", "--name-only", "--no-renames",
                          "--diff-filter=ACMT", "-z").split(b"\0"))
    for row in git("ls-files", "--stage", "-z").split(b"\0"):
        if not row:
            continue
        meta, path = row.split(b"\t", 1)
        if changed is None or path in changed:
            yield meta.split()[1], os.fsdecode(path)


def inspect(entries):
    guard = Guard()
    unique = {}
    for oid, name in entries:
        guard.path(name)
        unique[oid] = name
    if not unique:
        return
    raw_id_size = len(next(iter(unique))) // 2
    # Lê os objetos reais do Git, mesmo quando há edições fora do índice.
    with subprocess.Popen(["git", "cat-file", "--batch"], cwd=ROOT,
                          stdin=subprocess.PIPE, stdout=subprocess.PIPE) as proc:
        try:
            for oid, name in unique.items():
                proc.stdin.write(oid+b"\n")
                proc.stdin.flush()
                header = proc.stdout.readline().split()
                if len(header) != 3:
                    raise ValueError("Objeto Git indisponível: " + name)
                _, kind, size = header
                content = proc.stdout.read(int(size))
                if proc.stdout.read(1) != b"\n":
                    raise ValueError("Objeto Git incompleto: " + name)
                if kind == b"tree":
                    # Um arquivo renomeado pode reutilizar um blob antigo.
                    pos = 0
                    while pos < len(content):
                        start = content.index(b" ", pos)+1
                        end = content.index(b"\0", start)
                        guard.path(os.fsdecode(content[start:end]))
                        pos = end + 1 + raw_id_size
                else:
                    guard.check(name, content)
        finally:
            proc.stdin.close()
        if proc.wait():
            raise ValueError("Falha na leitura do Git.")


def install(terms):
    if subprocess.run(["git", "config", "--get", "core.hooksPath"], cwd=ROOT,
                      stdout=subprocess.DEVNULL).returncode == 0:
        raise ValueError("Já existe um diretório personalizado de hooks. Preserve a configuração existente.")
    policy = local_policy()
    if not policy:
        raise ValueError("Execute a instalação em um repositório Git.")
    folder = policy.parents[1] / "hooks"
    folder.mkdir(exist_ok=True)
    script = Path(__file__).resolve().relative_to(ROOT).as_posix()
    files = {}
    for event in ("pre-commit", "pre-push"):
        hook = folder / event
        body = f'#!/bin/sh\nexec python "{script}" {event}\n'.encode()
        if hook.exists() and hook.read_bytes() != body:
            raise ValueError("Hook existente preservado: " + str(hook))
        files[hook] = body
    if terms:
        policy.parent.mkdir(exist_ok=True)
        existing = policy.read_text("utf8").splitlines() if policy.exists() else []
        policy.write_text("\n".join(dict.fromkeys(existing + terms))+"\n", "utf8")
    for hook, body in files.items():
        hook.write_bytes(body)
        hook.chmod(0o755)
    print("Proteções locais instaladas.")


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv)>1 else "index"
    try:
        if mode == "install":
            install(sys.argv[2:])
        elif mode == "pre-push":
            inspect(objects_for_push(sys.stdin.buffer))
        elif mode in ("pre-commit", "index"):
            inspect(index_entries(mode == "pre-commit"))
        else:
            raise ValueError("Use install, index, pre-commit ou pre-push.")
    except ValueError as error:
        sys.exit(str(error))
