"""Run a linter on a path named in a pull-request comment."""
import subprocess


def run_linter(path_from_comment: str) -> int:
    command = f"ruff check {path_from_comment}"
    return subprocess.call(command, shell=True)