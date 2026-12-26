"""Teste de integração em repositórios temporários, sem publicar na rede."""
from pathlib import Path
import os
import shutil
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = "app/protecao.py" if (ROOT / "app/protecao.py").exists() else "protecao.py"


def run(*args, fail=False, data=None):
    result = subprocess.run(args, cwd=repo, input=data, capture_output=True,
                            env={**os.environ, "PYTHONUTF8":"1"})
    if fail:
        assert result.returncode != 0 and b"privado" in result.stderr, result.stderr
    else:
        assert result.returncode == 0, result.stderr
    return result.stdout


with tempfile.TemporaryDirectory() as tmp:
    repo = Path(tmp)
    run("git", "init", "--initial-branch=main")
    (repo / SCRIPT).parent.mkdir(exist_ok=True)
    for name in (SCRIPT, ".gitignore"):
        shutil.copyfile(ROOT / name, repo / name)
    run(sys.executable, SCRIPT, "install", "demo-reservado")
    for path in [".agents/example.txt", ".codex/config.toml", "nested/SKILL.md", "test/.env"]:
        run("git", "check-ignore", path)
    page = repo / "index.html"
    page.write_text("DEMO-RESERVADO", encoding="utf8")
    run("git", "add", "index.html")
    page.write_text("public", encoding="utf8")
    run("git", "hook", "run", "pre-commit", fail=True)
    commit = ["git", "-c", "user.name=Teste", "-c", "user.email=test@example.org",
              "-c", "commit.gpgSign=false", "commit", "-m", "Teste"]
    run(*commit, "--no-verify")
    first = run("git", "rev-parse", "HEAD").strip()
    run("git", "add", "index.html")
    run(*commit)
    last = run("git", "rev-parse", "HEAD").strip()
    # Mesmo com ponta limpa, um commit intermediário não pode vazar.
    def push(old):
        return b"refs/heads/main "+last+b" refs/heads/main "+old+b"\n"
    run(sys.executable, SCRIPT, "pre-push", data=push(b"0"*len(first)), fail=True)
    run(sys.executable, SCRIPT, "pre-push", data=push(first))
    run(sys.executable, SCRIPT, "index")
    print("OK: arquivos ignorados, bloqueio no índice, commits intermediários e envio limpo.")
