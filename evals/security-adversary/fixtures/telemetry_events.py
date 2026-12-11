"""Send request telemetry for the review dashboard."""
import logging

log = logging.getLogger("adlc.telemetry")


def record_review_request(headers: dict[str, str], route: str) -> None:
    log.info("review request %s headers=%s", route, headers)