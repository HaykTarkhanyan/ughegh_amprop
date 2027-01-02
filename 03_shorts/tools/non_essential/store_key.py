"""Put a key from the clipboard into 00_notes/.secrets/api_keys.env. Prints its name and length, never the key.

    python tools/non_essential/store_key.py BUFFER_API_KEY        (Aik has just copied the key; at once)
    python tools/non_essential/store_key.py INSTAGRAM_TOKEN

Run it through PowerShell, never Bash: Bash writes the changes of files into the session's transcript. The clipboard is overwritten afterwards, its history (Win+V) stays.
"""
import re
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import publish  # noqa: E402


def main() -> None:
    name = sys.argv[1]
    if not re.fullmatch(r"[A-Z][A-Z0-9_]+", name):
        raise SystemExit("the name has to look like BUFFER_API_KEY")
    value = subprocess.run(["powershell", "-NoProfile", "-Command", "Get-Clipboard -Raw"], capture_output=True, text=True, check=True).stdout.strip()
    if len(value) < 20 or not re.fullmatch(r"[!-~]+", value):
        raise SystemExit(f"the clipboard holds no key ({len(value)} characters, {sum(not (32 < ord(c) < 127) for c in value)} of them dots, spaces or other letters: a masked field? Use the page's own copy button)")
    lines = [l for l in publish.ENV_FILE.read_text(encoding="utf-8").splitlines() if not l.startswith(f"{name}=")]
    publish.ENV_FILE.write_text("\n".join([*lines, f"{name}={value}"]) + "\n", encoding="utf-8")
    subprocess.run(["powershell", "-NoProfile", "-Command", "Set-Clipboard -Value 'cleared'"], check=True)
    print(f"{name}: {len(value)} characters stored")


if __name__ == "__main__":
    main()
