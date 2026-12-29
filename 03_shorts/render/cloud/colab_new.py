"""`colab new` that survives a lost answer. Runs inside WSL with the Colab CLI's own Python; cloud/t4.py calls it.

    <uv tools>/google-colab-cli/bin/python colab_new.py <session> [<notebook id>]

Colab sometimes needs more than the CLI's 120 s to hand out a T4. The CLI then dies with a ReadTimeout, while the machine exists, belongs to no session and
uses up free hours (twice on 2026-12-29). Asking again with the same notebook id gives back that same machine, so this asks up to five times.
<notebook id>: takes over a machine from an earlier, lost request (the id stands after "nbh=" in ~/.config/colab-cli/colab.log). Runtime: 5 s to a few minutes.
"""
import sys
import uuid

import requests
from colab_cli import client
from colab_cli.cli import app

session, notebook = sys.argv[1], uuid.UUID(sys.argv[2]) if len(sys.argv) > 2 else uuid.uuid4()
owner = next(c for c in vars(client).values() if isinstance(c, type) and "assign" in vars(c))
ask = owner.assign


def assign(self, _hash, **kw):
    for n in range(1, 6):
        try:
            return ask(self, notebook, **kw)
        except requests.exceptions.ReadTimeout:
            print(f"no answer to request {n} for notebook {notebook}, asking again", flush=True)
    raise SystemExit(f"Colab did not answer five times (notebook {notebook}); see `colab sessions` for a machine left behind")


owner.assign = assign
sys.argv = ["colab", "new", "-s", session, "--gpu", "T4"]
app()
