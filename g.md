# Earthquake Preparedness & Real-Time AI Simulator

An end-to-end full-stack seismic preparedness assistant and real-time regional impact simulator. The application combines a **React + TypeScript** frontend, a **FastAPI** NDJSON streaming backend, a **ChromaDB RAG** safety knowledge base, live **USGS & Open-Meteo** environmental feeds, OpenStreetMap spatial profiling, and a trained **AI Historical Analog Aftershock Ensemble** paired with a guarded **Chain-of-Thought (CoT) LLM** pipeline.

---

## Key Features

### 1. Real-Time Multi-Source Simulation Pipeline (`realtime_pipeline.py`)
* **Parallel Live Data Collection:** Simultaneously fetches live 30-day / 24-hour regional seismicity (M2.5+ within 250 km) from the **USGS Earthquake API** and 24-hour precipitation/soil saturation metrics from **Open-Meteo**.
* **AI Historical Analog Aftershock Model (`models/aftershock_ai.pkl`):** Hybrid ensemble combining `HistGradientBoostingRegressor` and `MLPRegressor` trained on a 124,304-row global earthquake catalog (`data/catalog.csv`). Estimates conditional 1h / 6h / 24h next-shock probability windows and 24h / 7d multi-tier rates (M4+ through M7+) with Omori-law temporal decay.
* **Spatial & Community Context (`area_gatherer.py` & `impacts.py`):** Maps nearby cities, towns, and villages (with Modified Mercalli Intensity sensory descriptions), elevation/terrain classification, local time-of-day traffic congestion, named roads/bridges/tunnels, and open parks/assembly spots.
* **Chain-of-Thought (CoT) Civil-Engineering Synthesis:** Structures reasoning (`<thought>`) before generating a 4-part briefing (`<simulation>`) covering seismic statistics, community shaking experience, crowd/traffic chokepoints, and grounded safety actions.

### 2. Strict Anti-Hallucination & Safety Guardrails
* **Exact Numerical Grounding (`unknown_numbers`):** Verifies that every number in the LLM output matches pre-computed physics, USGS, weather, or RAG values—automatically falling back to the raw engineering data summary if ungrounded numbers appear.
* **Anti-Prediction Safeguards (`forbidden_claims` & `SAFE_DISCLAIMER`):** Blocks deterministic earthquake prediction language and frames all outputs as conditional historical statistical estimates and readiness exercises.
* **Refusal Prevention:** Uses assistant pre-fills and structured civil-engineering data-to-text framing to prevent false LLM refusals during hypothetical stress tests.

### 3. Intelligent Request Routing & Live Streaming (`backend/`)
* **3-Way Smart Router (`backend/rag_interface.py`):**
  1. *Live USGS Feed Queries:* Answers questions about recent/latest earthquakes and runs full simulations on active events.
  2. *Location & Scenario Simulations:* Resolves any city, region, or pasted USGS alert via live event matching, Open-Meteo Geocoding, and Photon OSM, then runs the full 3-stage simulation pipeline.
  3. *Grounded Safety Q&A:* Queries the local `chroma_db` vector store (`quake_docs` with `bge-m3` embeddings) and returns cited preparedness steps.
* **NDJSON Streaming & 15-Second Heartbeat (`POST /api/chat/stream`):** Streams real-time phase updates (`[0/3]` through `[3/3]`) and background heartbeat pings every 15 seconds to eliminate browser/proxy timeouts during multi-step LLM reasoning.
* **Multimodal & Live Alert Endpoints:** Includes `GET /api/earthquakes`, `GET /api/alert`, `POST /api/audio` (local Whisper transcription), and `POST /api/image` (local multimodal hazard description).

### 4. Interactive React Frontend (`frontend/`)
* **Live Progress Bubbles (`App.tsx` & `MessageBubble.tsx`):** Displays real-time pipeline phases and elapsed-time heartbeat pings inside pending assistant bubbles, followed by formatted responses and source citations.
* **Live Earthquake Sidebar (`EarthquakePanel.tsx`):** Continuously displays recent global USGS events and AI-summarized alert cards.

---

## Project Structure

```text
quake-chat/
├── start_app.bat               # One-click Windows launcher (Ollama + FastAPI + Vite + Browser)
├── realtime_pipeline.py        # Parallel USGS/Weather, AI aftershock model, & CoT simulation engine
├── area_gatherer.py            # GeoNames & Photon OSM spatial/terrain/infrastructure collector
├── impacts.py                  # Seismic attenuation, MMI shaking, population & cost calculator
├── quake_describe.py           # ChromaDB RAG retrieval & numerical grounding verification
├── quake_simulate.py           # MMI sensory perception & time-of-day traffic modeling
├── usgs.py                     # Live USGS GeoJSON feed client
├── data/
│   └── catalog.csv             # 124,304-row historical earthquake catalog
├── models/
│   └── aftershock_ai.pkl       # Trained GBDT + MLP historical analog ensemble
├── chroma_db/                  # Persistent ChromaDB vector store (quake_docs)
├── backend/
│   ├── main.py                 # FastAPI server with /api/chat/stream NDJSON & heartbeat pings
│   └── rag_interface.py        # Smart router connecting FastAPI to RAG, USGS, & realtime_pipeline
└── frontend/
    ├── .env                    # VITE_API_URL=http://localhost:8000 & VITE_USE_FAKE=false
    └── src/
        ├── App.tsx             # Main chat UI & streaming state management
        ├── api.ts              # NDJSON stream reader with auto-resetting timeout
        ├── MessageBubble.tsx   # Live status/ping indicator, answer display, & source citations
        └── EarthquakePanel.tsx # Live USGS earthquake feed & alert summary panel