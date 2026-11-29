import json
import os
import time
from pathlib import Path

import httpx


FEED_URL = "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson"
TTL = int(os.getenv("USGS_CACHE_SECONDS", "300"))

SAMPLE = json.loads(
    (Path(__file__).parent / "sample_quake.json").read_text()
)

_cache = {
    "events": None,
    "fetched_at": 0.0,
}


def _parse(data: dict) -> list[dict]:
    events = []

    for feature in data.get("features", []):
        properties = feature["properties"]
        geometry = feature["geometry"]

        coordinates = geometry.get("coordinates", [])

        if properties.get("mag") is None:
            continue

        if len(coordinates) < 3:
            continue

        longitude = coordinates[0]
        latitude = coordinates[1]
        depth_km = coordinates[2]

        events.append(
            {
                "id": feature["id"],
                "mag": properties["mag"],
                "place": properties.get("place") or "Unknown",

                # Earthquake location
                "latitude": latitude,
                "longitude": longitude,
                "depth_km": depth_km,

                "time": properties["time"],
                "url": properties.get("url"),
            }
        )

    events.sort(
        key=lambda earthquake: earthquake["time"],
        reverse=True
    )

    return events


def get_earthquakes() -> dict:
    """
    Return cached earthquake events.

    Refresh every TTL seconds.
    If USGS is unavailable, use stale data.
    If no data exists, use the sample earthquake.
    """

    now = time.time()

    fresh = (
        _cache["events"] is not None
        and now - _cache["fetched_at"] < TTL
    )

    if not fresh:
        try:
            response = httpx.get(
                FEED_URL,
                timeout=8
            )

            response.raise_for_status()

            _cache["events"] = _parse(response.json())
            _cache["fetched_at"] = now

        except Exception as e:
            print("USGS error:", e)

            if _cache["events"] is None:
                return {
                    "events": [SAMPLE],
                    "updated_at": None,
                    "source": "sample",
                    "stale": True,
                }

            return {
                "events": _cache["events"],
                "updated_at": _cache["fetched_at"],
                "source": "usgs",
                "stale": True,
            }

    return {
        "events": _cache["events"],
        "updated_at": _cache["fetched_at"],
        "source": "usgs",
        "stale": False,
    }