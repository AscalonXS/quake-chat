"""
Bridge between the FastAPI backend and the existing earthquake AI system.

The frontend/backend API stays unchanged.
This file connects:
    FastAPI -> ask.py -> RAG / scenario / simulation
"""

import sys
from pathlib import Path

# Project root:
# quake-chat/
# ├── ask.py
# ├── impacts.py
# ├── quake_describe.py
# ├── quake_simulate.py
# └── backend/
#
# Since this file is inside backend/, add the project root to Python's path.

PROJECT_ROOT = Path(__file__).resolve().parent.parent

if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))


from ask import (
    answer,
    parse_request,
    explain_scenario,
    simulate_area,
)


def answer_question(question: str) -> dict:
    """
    Main function called by FastAPI.

    Returns:
        {
            "answer": str,
            "sources": list,
            "grounded": bool
        }
    """

    question = question.strip()

    if not question:
        return {
            "answer": "Please enter a question.",
            "sources": [],
            "grounded": False,
        }

    # --------------------------------------------------
    # 1. Check whether this is an earthquake scenario
    # --------------------------------------------------

    params = parse_request(question)

    if params:
        lat, lon, magnitude, depth_km, hour = params

        lower = question.lower()

        simulation_words = (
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
            "where will",
            "time",
        )

        # Detailed area simulation
        if any(word in lower for word in simulation_words):

            output = simulate_area(
                lat,
                lon,
                magnitude,
                depth_km,
                hour=hour,
            )

            return {
                "answer": output["simulation"],
                "sources": [],
                "grounded": True,
            }

        # Normal earthquake scenario
        output = explain_scenario(
            lat,
            lon,
            magnitude,
            depth_km,
        )

        return {
            "answer": output["description"],
            "sources": [],
            "grounded": True,
        }

    # --------------------------------------------------
    # 2. Normal RAG question
    # --------------------------------------------------

    text, metadata = answer(question)

    sources = []

    for meta in metadata:
        sources.append({
            "title": meta.get("source", "Unknown source"),
            "page": meta.get("page", 0),
            "snippet": meta.get("snippet", ""),
        })

    return {
        "answer": text,
        "sources": sources,
        "grounded": bool(metadata),
    }


# ------------------------------------------------------
# Temporary placeholders for now
# ------------------------------------------------------

def transcribe_audio(path: str) -> str:
    raise RuntimeError(
        "Audio transcription is not connected yet."
    )


def describe_photo(image_bytes: bytes, mime: str) -> str:
    raise RuntimeError(
        "Image description is not connected yet."
    )


def summarize_quake(quake: dict) -> str:
    """
    Temporary implementation.

    We can connect this to quake_describe.py later.
    """

    return (
        f"Magnitude {quake['mag']} earthquake reported "
        f"near {quake['place']}. "
        "Follow official earthquake safety guidance and "
        "be prepared for aftershocks."
    )