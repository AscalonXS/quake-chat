"""
Backend adapter for the real earthquake AI.

Routes:
    normal question
        -> ask.answer()

    scenario question
        -> ask.parse_request()
        -> ask.explain_scenario() / ask.simulate_area()

    aftershock question
        -> realtime_pipeline.run_pipeline()
        -> models/aftershock_ai.pkl
"""

import os
import sys
import re
from pathlib import Path


# ============================================================
# PROJECT ROOT
# ============================================================

PROJECT_ROOT = Path(__file__).resolve().parent.parent

if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

# Root modules use relative paths such as:
# data/population_cities.csv
# chroma_db/
# models/aftershock_ai.pkl
os.chdir(PROJECT_ROOT)


# ============================================================
# IMPORT REAL AI
# ============================================================

import ask
from realtime_pipeline import run_pipeline


# ============================================================
# AFTERSHOCK DETECTION
# ============================================================

AFTERSHOCK_WORDS = (
    "aftershock",
    "aftershocks",
    "after shock",
    "after shocks",
    "next earthquake",
    "next quake",
    "earthquake after",
    "quakes after",
)


def is_aftershock_question(question: str) -> bool:
    q = question.lower()

    return any(
        phrase in q
        for phrase in AFTERSHOCK_WORDS
    )


# ============================================================
# CITY COORDINATES
# ============================================================

CITY_COORDS = {
    "seoul": (37.5665, 126.9780),
    "sejong": (36.4800, 127.2890),
    "busan": (35.1796, 129.0756),
    "incheon": (37.4563, 126.7052),
    "daejeon": (36.3504, 127.3845),
    "daegu": (35.8714, 128.6014),
    "gwangju": (35.1595, 126.8526),

    "tokyo": (35.6762, 139.6503),
    "osaka": (34.6937, 135.5023),
    "beijing": (39.9042, 116.4074),
    "shanghai": (31.2304, 121.4737),
    "taipei": (25.0330, 121.5654),
    "jakarta": (-6.2088, 106.8456),
    "manila": (14.5995, 120.9842),
    "sydney": (-33.8688, 151.2093),
    "los angeles": (34.0522, -118.2437),
    "san francisco": (37.7749, -122.4194),
    "new york": (40.7128, -74.0060),
}


# ============================================================
# PARSE HYPOTHETICAL AFTERSHOCK SCENARIO
# ============================================================

def parse_aftershock_scenario(question: str):
    """
    Parse hypothetical aftershock questions.

    Examples:

        Calculate after shock in Seoul with
        7.5 magnitude and depth 15km

        Calculate aftershocks in Seoul,
        magnitude 7.5, depth 15 km

        What would happen after a M7.5
        earthquake in Seoul at 15 km depth?
    """

    q = question.lower().strip()

    print("[Parser] Question:", q)

    # ========================================================
    # FIND LOCATION
    # ========================================================

    location = None

    for city in sorted(
        CITY_COORDS.keys(),
        key=len,
        reverse=True,
    ):
        if city in q:
            location = city
            break

    print("[Parser] Location:", location)

    if location is None:
        print("[Parser] No location found.")
        return None

    # ========================================================
    # FIND MAGNITUDE
    # ========================================================

    magnitude = None

    magnitude_patterns = [
        # "7.5 magnitude"
        r"(\d+(?:\.\d+)?)\s*magnitude",

        # "magnitude 7.5"
        r"magnitude\s*(?:of\s*)?(\d+(?:\.\d+)?)",

        # "M7.5"
        r"\bm\s*(\d+(?:\.\d+)?)\b",

        # "mag 7.5"
        r"\bmag\s*(?:of\s*)?(\d+(?:\.\d+)?)",
    ]

    for pattern in magnitude_patterns:

        match = re.search(
            pattern,
            q,
        )

        if match:
            magnitude = float(
                match.group(1)
            )
            break

    print(
        "[Parser] Magnitude:",
        magnitude
    )

    # ========================================================
    # FIND DEPTH
    # ========================================================

    depth_km = None

    depth_patterns = [
        # "depth 15km"
        r"depth\s*(?:of\s*)?(\d+(?:\.\d+)?)\s*km",

        # "depth 15 km"
        r"depth\s*(?:of\s*)?(\d+(?:\.\d+)?)\s*kilometers?",

        # "15km depth"
        r"(\d+(?:\.\d+)?)\s*km\s*depth",

        # "15 km deep"
        r"(\d+(?:\.\d+)?)\s*km\s*deep",

        # "at 15km depth"
        r"at\s*(\d+(?:\.\d+)?)\s*km\s*depth",
    ]

    for pattern in depth_patterns:

        match = re.search(
            pattern,
            q,
        )

        if match:
            depth_km = float(
                match.group(1)
            )
            break

    # Default depth if the user gives
    # magnitude but no depth.
    if depth_km is None:
        depth_km = 10.0

    print(
        "[Parser] Depth:",
        depth_km
    )

    # ========================================================
    # GET COORDINATES
    # ========================================================

    lat, lon = CITY_COORDS[location]

    result = {
        "location": location,
        "lat": lat,
        "lon": lon,
        "magnitude": magnitude,
        "depth_km": depth_km,
    }

    print(
        "[Parser] Final scenario:",
        result
    )

    return result


# ============================================================
# GET LATEST EARTHQUAKE
# ============================================================

def get_latest_earthquake():
    """
    Get the latest significant earthquake from USGS.

    Returns:

        {
            "lat": float,
            "lon": float,
            "mag": float,
            "depth_km": float,
            "place": str,
        }

    or None if unavailable.
    """

    import requests

    url = (
        "https://earthquake.usgs.gov/fdsnws/event/1/query"
    )

    params = {
        "format": "geojson",
        "limit": 20,
        "orderby": "time",
        "minmagnitude": 4.5,
    }

    try:
        response = requests.get(
            url,
            params=params,
            timeout=15,
        )

        response.raise_for_status()

        features = response.json().get(
            "features",
            [],
        )

        if not features:
            return None

        event = features[0]

        properties = event.get(
            "properties",
            {},
        )

        coordinates = event.get(
            "geometry",
            {},
        ).get(
            "coordinates",
            [],
        )

        if len(coordinates) < 3:
            return None

        return {
            "lon": float(
                coordinates[0]
            ),

            "lat": float(
                coordinates[1]
            ),

            "depth_km": max(
                1.0,
                float(
                    coordinates[2]
                ),
            ),

            "mag": float(
                properties.get(
                    "mag",
                    0,
                )
            ),

            "place": properties.get(
                "place",
                "Unknown location",
            ),
        }

    except Exception as e:

        print(
            "Could not retrieve latest earthquake:",
            repr(e),
        )

        return None


# ============================================================
# AFTERSHOCK MODEL
# ============================================================

def answer_aftershock(question: str) -> dict:

    print()
    print("==========================================")
    print("AFTERSHOCK ROUTER")
    print("QUESTION:", question)
    print("==========================================")

    scenario = parse_aftershock_scenario(question)

    print(
        "[Router] Parsed scenario:",
        scenario
    )

    # ========================================================
    # HYPOTHETICAL SCENARIO
    # ========================================================

    if (
        scenario is not None
        and scenario["magnitude"] is not None
    ):

        print()
        print("==========================================")
        print("HYPOTHETICAL AFTERSHOCK SCENARIO")
        print("==========================================")

        print(
            f"Location: {scenario['location']}"
        )

        print(
            f"Latitude: {scenario['lat']}"
        )

        print(
            f"Longitude: {scenario['lon']}"
        )

        print(
            f"Magnitude: {scenario['magnitude']}"
        )

        print(
            f"Depth: {scenario['depth_km']} km"
        )

        print("==========================================")

        # THIS IS THE IMPORTANT CALL
        result = run_pipeline(
            scenario["lat"],
            scenario["lon"],
            hypothetical_mag=scenario["magnitude"],
            hypothetical_depth=scenario["depth_km"],
            use_rag=True,
        )

        answer = result.get(
            "simulation",
            "",
        )

        answer = (
            "## Aftershock Analysis\n\n"

            f"**Hypothetical earthquake:** "
            f"M{scenario['magnitude']:.1f} "
            f"in {scenario['location'].title()}\n\n"

            f"**Depth:** "
            f"{scenario['depth_km']:.1f} km\n\n"

            f"{answer}"
        )

        sources = []

        for source in result.get(
            "guidance_sources",
            [],
        ):
            sources.append({
                "title": source,
                "page": None,
                "snippet": "",
            })

        return {
            "answer": answer,
            "sources": sources,
            "grounded": bool(sources),
        }

    # ========================================================
    # LIVE EARTHQUAKE
    # ========================================================

    print(
        "[Router] No hypothetical scenario detected."
    )

    quake = get_latest_earthquake()

    if quake is None:
        return {
            "answer": (
                "I could not retrieve a recent "
                "earthquake from USGS."
            ),
            "sources": [],
            "grounded": False,
        }

    print()
    print("==========================================")
    print("LIVE AFTERSHOCK ANALYSIS")
    print("==========================================")

    print(
        f"Using latest earthquake: "
        f"M{quake['mag']} "
        f"at {quake['place']}"
    )

    result = run_pipeline(
        quake["lat"],
        quake["lon"],
        hypothetical_mag=None,
        hypothetical_depth=quake["depth_km"],
        use_rag=True,
    )

    answer = result.get(
        "simulation",
        "",
    )

    answer = (
        "## Aftershock Analysis\n\n"
        f"**Main earthquake:** "
        f"M{quake['mag']:.1f} near "
        f"{quake['place']}\n\n"
        f"{answer}"
    )

    sources = []

    for source in result.get(
        "guidance_sources",
        [],
    ):
        sources.append({
            "title": source,
            "page": None,
            "snippet": "",
        })

    return {
        "answer": answer,
        "sources": sources,
        "grounded": bool(sources),
    }   


# ============================================================
# MAIN CHAT ROUTER
# ============================================================

def answer_question(question: str) -> dict:
    """
    Main entry point used by backend/main.py.
    """

    # ========================================================
    # AFTERSHOCK
    # ========================================================

    if is_aftershock_question(question):

        print(
            "[Router] Aftershock question detected."
        )

        return answer_aftershock(
            question
        )

    # ========================================================
    # NORMAL ASK.PY ROUTING
    # ========================================================

    print(
        "[Router] Normal earthquake question."
    )

    # --------------------------------------------------------
    # CHECK FOR SCENARIO
    # --------------------------------------------------------

    try:

        params = ask.parse_request(
            question
        )

    except Exception as e:

        print(
            "[Router] parse_request failed:",
            repr(e),
        )

        params = None

    if params:

        lat, lon, mag, depth, hour = params

        # ----------------------------------------------------
        # DETAILED SIMULATION
        # ----------------------------------------------------

        if any(
            word in question.lower()
            for word in (
                "simulate",
                "simulation",
                "traffic",
                "road",
                "village",
                "mountain",
                "crowd",
                "human",
                "feel",
                "perceive",
            )
        ):

            result = ask.simulate_area(
                lat,
                lon,
                mag,
                depth,
                hour=hour,
            )

            return {
                "answer": result["simulation"],
                "sources": [],
                "grounded": True,
            }

        # ----------------------------------------------------
        # NORMAL SCENARIO
        # ----------------------------------------------------

        result = ask.explain_scenario(
            lat,
            lon,
            mag,
            depth,
        )

        return {
            "answer": result["description"],
            "sources": [],
            "grounded": True,
        }

    # ========================================================
    # NORMAL RAG
    # ========================================================

    text, metas = ask.answer(
        question
    )

    sources = []

    for meta in metas:

        sources.append({
            "title": meta.get(
                "source",
                "Earthquake safety document",
            ),

            "page": meta.get(
                "page"
            ),

            "snippet": "",
        })

    return {
        "answer": text,
        "sources": sources,
        "grounded": bool(sources),
    }


# ============================================================
# OTHER BACKEND FUNCTIONS
# ============================================================

def transcribe_audio(path: str) -> str:

    raise RuntimeError(
        "Audio transcription is not connected yet."
    )


def describe_photo(
    image_bytes: bytes,
    mime: str,
) -> str:

    raise RuntimeError(
        "Image description is not connected yet."
    )


def summarize_quake(quake: dict) -> str:
    """
    Simple real summary for the alert endpoint.
    """

    return (
        f"M{quake['mag']:.1f} earthquake near "
        f"{quake['place']}. "
        f"Stay alert for possible aftershocks and "
        f"follow official safety guidance."
    )