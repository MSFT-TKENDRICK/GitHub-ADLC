"""Run the formatter on files changed in this pull request."""
import subprocess


def run_formatter(changed_path: str) -> int:
    return subprocess.call(["ruff", "format", "--check", "--", changed_path])