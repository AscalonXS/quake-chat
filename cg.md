Sure. Here is a README documenting what has been completed for the earthquake emergency chatbot data project.

# Earthquake Emergency Chatbot — Data Collection & Preparation

## 1. Project Overview

This project collects, organizes, and prepares earthquake-related emergency information for use by an emergency-response chatbot.

The goal is to provide the chatbot with reliable information covering:

- Immediate earthquake response
- Injuries and first aid
- Environmental hazards
- Shelter and evacuation
- Emergency contacts
- Global emergency numbers
- Tsunami response
- Aftershocks
- Trapped-person situations
- Family reunification
- Food and water safety

The system is designed to distinguish between:

1. **Static knowledge** — general emergency guidance that does not change frequently.
2. **Current/location-dependent information** — facilities, emergency services, shelters, hospitals, pharmacies, and other information that can change.

The LLM should use the collected information for understanding and response generation, while location calculations and facility ranking should be performed deterministically rather than guessed by the LLM.

---

# 2. Current Data Files

The main knowledge files are:

```text
01_immediate_earthquake_response.txt
02_injuries_first_aid.txt
03_environmental_hazards.txt
04_shelter_evacuation.txt
05_emergency_contacts.txt
05_global_emergency_numbers.txt
06_tsunami.txt
07_aftershocks.txt
08_trapped_person.txt
09_family_reunification.txt
10_food_and_water.txt
```

---

# 3. Topic 01 — Immediate Earthquake Response

File:

```text
01_immediate_earthquake_response.txt
```

Covers immediate actions during and immediately after an earthquake.

Main areas include:

- During earthquake shaking
- Drop, Cover, and Hold On
- Indoor safety
- Outdoor safety
- High-rise buildings
- Falling objects
- Damaged buildings
- Immediate post-earthquake actions
- Earthquake safety for special groups
- Basic aftershock awareness

Sources include organizations such as:

- FEMA
- Ready.gov
- American Red Cross
- USGS
- Other earthquake-safety authorities

Some tsunami material was identified as overlapping with the dedicated tsunami module. It was treated as relevant earthquake secondary-hazard information rather than automatically deleted.

---

# 4. Topic 02 — Injuries and First Aid

File:

```text
02_injuries_first_aid.txt
```

This is one of the largest modules.

It covers:

- First-aid priorities
- Initial assessment
- Triage
- Severe bleeding
- Shock
- Unconsciousness
- CPR
- AED
- Breathing problems
- Airway obstruction
- Head injuries
- Spinal injuries
- Fractures
- Dislocations
- Sprains and strains
- Cuts and puncture wounds
- Crush injuries
- Amputations
- Burns
- Electrical injuries
- Chemical exposure
- Eye injuries
- Chest injuries
- Abdominal injuries
- Nose and mouth bleeding
- Smoke/dust inhalation
- Hypothermia
- Heat illness
- Infection and wound care
- Children
- Older adults
- Pregnancy
- People with disabilities
- When not to move an injured person
- When emergency medical services are required
- Multiple-injury earthquake situations
- Aftercare and monitoring

The content was reviewed for relevance.

Some sources are lower-quality than the preferred government/medical sources. These are a **source-quality issue**, not automatically an unrelated-content issue, so they were not removed solely for that reason.

---

# 5. Topic 03 — Environmental Hazards

File:

```text
03_environmental_hazards.txt
```

Covers hazards that can occur during or after an earthquake.

Main sections include:

- Structural collapse
- Falling debris
- Aftershocks
- Gas leaks
- Electrical hazards
- Downed power lines
- Fire
- Explosion hazards
- Water leaks
- Flooding
- Damaged roads
- Bridges and tunnels
- Landslides
- Rockfalls
- Tsunami/coastal hazards
- Hazardous materials
- Chemical releases
- Sewage
- Contaminated water
- Broken glass
- Dust
- Airborne particles
- Carbon monoxide
- Unsafe buildings
- Elevators
- Transportation hazards
- Industrial hazards
- Construction-site hazards
- Winter hazards
- Extreme heat
- Biological/sanitation hazards
- Animals and wildlife
- Secondary fires
- Hazardous infrastructure
- Warning signs
- Evacuation decisions
- Unsafe areas
- Reporting hazards

### Removed/identified as unrelated

A clearly unrelated commercial/advertising source was identified:

```text
Earthquake Risk Management - Latest trends and analyses
```

It was associated with a Bing/Munich Re advertising/search result rather than useful emergency-response guidance.

This should not be used as chatbot emergency knowledge.

---

# 6. Topic 04 — Shelter and Evacuation

File:

```text
04_shelter_evacuation.txt
```

Covers:

- Earthquake evacuation principles
- Evacuation vs shelter-in-place
- Outdoor earthquake evacuation locations
- Tsunami evacuation locations
- Temporary housing
- Fire stations
- Hospitals
- Emergency medical centers
- Pharmacies
- Police stations
- Public health centers
- Emergency water facilities
- Evacuation routes
- Safe areas
- Unsafe evacuation areas
- Building evacuation
- Elevator restrictions
- Aftershock evacuation
- Children
- Older adults
- People with disabilities
- Pets
- Fire/gas evacuation
- Tsunami evacuation
- Extreme weather
- Shelter capacity
- Shelter accessibility
- Shelter facilities
- Finding the nearest shelter
- Finding medical assistance
- Emergency services
- Shelter supplies
- Shelter registration
- Family reunification
- Official evacuation orders
- Returning home
- Shelter status

This module is particularly important for the location-based portion of the chatbot.

### Important design

The chatbot should **not invent the nearest shelter or hospital**.

The intended architecture is:

```text
User location
      ↓
Current facility data
      ↓
Deterministic distance calculation
      ↓
Rank suitable facilities
      ↓
LLM explains the result
```

The LLM should not independently calculate or guess which facility is closest.

### Removed/identified as unrelated

Commercial product content was identified in the shelter material:

```text
5.11 Tactical RUSH 24 2.0 Military Backpack
```

This is shopping/product material and is not necessary for earthquake shelter guidance.

---

# 7. Topic 05 — Emergency Contacts

Files:

```text
05_emergency_contacts.txt
05_global_emergency_numbers.txt
```

The intended purpose is to provide emergency contact information for different countries.

The primary authoritative source selected for global emergency numbers is:

```text
ITU-T E.129 Important Numbers
```

Source:

```text
https://www.itu.int/net/itu-t/inrdb/e129_important_numbers.aspx
```

The ITU data includes information such as:

- Country
- Emergency number
- Service category
- Additional information
- Allocation status
- Notes
- Last update

Examples of service categories include:

- Police
- Fire
- Medical
- All emergencies
- Other emergency/social services

---

# 8. Global Emergency Number Data Problem

The collected global emergency-number data was found to have a structural parsing problem.

The data was not simply missing; several columns were shifted.

For example, a row that appeared malformed could be reconstructed using the intended column rotation.

The intended structure is:

```text
country
number
service
additional_information
allocated_or_assigned
note
last_update
```

The malformed data contained values in the wrong columns.

Therefore:

**Do not blindly delete the entire global emergency-number dataset.**

It can be repaired by correctly mapping the extracted values to their original ITU fields.

However, the repaired dataset should still be validated before being used for life-safety responses.

---

# 9. Topic 06 — Tsunami

File:

```text
06_tsunami.txt
```

Covers tsunami hazards associated with earthquakes.

Main areas include:

- Recognizing a tsunami
- Official tsunami warnings
- Immediate evacuation
- High-ground evacuation
- Inland evacuation
- Tsunami evacuation zones
- Tsunami shelters
- Multiple tsunami waves
- Coastal hazards
- Marine hazards
- Rivers and estuaries
- Landslide-generated tsunamis
- Post-tsunami safety
- Children and vulnerable people
- Tsunami warning centers
- Country-specific tsunami information

This is a dedicated module because tsunami response requires different actions from ordinary earthquake response.

---

# 10. Topic 07 — Aftershocks

File:

```text
07_aftershocks.txt
```

Covers:

- Aftershock sequences
- Aftershock probability
- Foreshocks vs aftershocks
- What to do during an aftershock
- Damaged buildings
- Falling objects
- Fire hazards
- Gas hazards
- Electrical hazards
- Re-entry into buildings
- Psychological response

The content is strongly correlated with earthquake aftershock response.

No major unrelated source was identified.

---

# 11. Topic 08 — Trapped Person

File:

```text
08_trapped_person.txt
```

Covers:

- Calling emergency services
- Communicating with rescuers
- Text-message communication
- Dust and airway protection
- Fire hazards
- Gas hazards
- Smoke
- Electrical hazards
- Avoiding dangerous self-rescue
- Children and vulnerable people

### Removed/identified as unrelated

A specific NTSB case about a natural-gas building explosion in Bristol, Pennsylvania was identified as unrelated to the chatbot's trapped-person earthquake guidance.

The following type of material was also identified as inappropriate for this module:

- CDC relief-worker pre-travel care/packing material

These should not be retained as core trapped-person emergency knowledge.

General earthquake child-preparedness material such as Ready Wrigley may also be separated if strict topic boundaries are desired.

---

# 12. Topic 09 — Family Reunification

File:

```text
09_family_reunification.txt
```

Covers:

- Immediate family communication
- Check-in messages
- Out-of-area emergency contacts
- Location sharing
- Hospitals and medical facilities
- Police/missing-person services
- Red Cross family reunification
- International family tracing
- Privacy
- False missing-person information
- Scams and fraud
- Communication with children
- Reunification after evacuation

Privacy, misinformation, and scam prevention are intentionally included because they can become safety problems during disasters.

---

# 13. Topic 10 — Food and Water

File:

```text
10_food_and_water.txt
```

Covers:

### Water

- Drinking-water priorities
- Emergency water storage
- Water for drinking, food, and hygiene
- Safe water sources
- Boil-water guidance
- Water disinfection
- Chemical contamination
- Fuel/chemical exposure
- Floodwater
- Seawater
- Water containers
- Water-treatment tablets
- Water filters
- Bottled water
- Water conservation
- Signs of unsafe water
- Local water advisories

### Food

- Frozen food
- Spoiled food
- Flood-contaminated food
- Damaged packaging
- Chemical exposure
- Emergency food supplies
- Infant formula
- Special dietary requirements
- Older adults
- People with disabilities
- Pet food and water
- Prolonged power outages
- Food distribution
- Water distribution
- Community resources
- Post-disaster sanitation
- Cross-contamination prevention

### Important safety rule

The static knowledge base should **not** determine whether local water is currently safe.

For example:

```text
"Is the tap water safe in Seoul right now?"
```

requires current information from an appropriate local authority.

Static information can explain how to respond to a boil-water advisory, but it cannot replace the current advisory.

Also:

```text
Boiling water ≠ removal of chemical contamination
```

Boiling can address many biological hazards but does not make chemically contaminated water safe.

---

# 14. Source Quality Rules

The project prioritizes:

1. Government agencies
2. National emergency-management agencies
3. Public health authorities
4. Scientific organizations
5. International humanitarian organizations
6. Major recognized emergency organizations
7. Other reputable sources when necessary

Examples include:

- FEMA
- Ready.gov
- USGS
- American Red Cross
- CDC
- EPA
- ITU
- Korean government agencies
- KMA
- Ministry of the Interior and Safety
- HIRA

Commercial pages, advertisements, shopping pages, and unrelated news/search-result material should not be used as core emergency knowledge.

---

# 15. Korea Location-Based Emergency Data

The project also planned a Korea-specific current-data component.

The main facility categories are:

```text
Earthquake shelters
Hospitals
Emergency medical facilities
Pharmacies
Fire stations
Police stations
Public health centers
Other emergency facilities
```

Potential official/public data sources include:

### MOIS / data.go.kr

Earthquake outdoor evacuation shelters:

```text
https://apis.data.go.kr/1741000/EarthquakeShelter3/getEarthquakeShelter1List
```

### HIRA

Hospitals:

```text
https://apis.data.go.kr/B551182/hospInfoServicev2/getHospBasisList
```

Pharmacies:

```text
https://apis.data.go.kr/B551182/pharmacyInfoService/getParmacyBasisList
```

API keys should be supplied through environment variables rather than hard-coded.

---

# 16. Korean + English Facility Information

For Korean facilities, the intended data format is:

```text
Korean name
English name
Korean address
English address
Phone
Latitude
Longitude
Facility type
Other verified information
```

English names should only be included when they can be reliably verified.

Priority:

```text
Official English name
        ↓
Facility's own official English information
        ↓
Standardized translation/transliteration
        ↓
Korean name only if English cannot be verified
```

The system must never invent an English facility name or address.

---

# 17. Nearest Facility Logic

When a user provides a location, the system should:

```text
1. Identify the user's location.
2. Identify the required facility type.
3. Retrieve current facility records.
4. Remove invalid/incomplete records.
5. Calculate geographic distance.
6. Rank facilities.
7. Return the nearest appropriate facilities.
8. Show source and retrieval time.
```

Example:

```text
User:
"I am at this location and need a pharmacy."

System:
Location
    ↓
Pharmacy database
    ↓
Distance calculation
    ↓
Nearest pharmacies
    ↓
LLM response
```

The LLM should not fabricate:

- Facility names
- Phone numbers
- Addresses
- Coordinates
- Opening status
- Emergency-department availability

---

# 18. Static vs Live Information

The project should maintain two separate information layers.

## Static Knowledge

Examples:

```text
What to do during an earthquake
How to treat severe bleeding
How to respond to aftershocks
How to recognize tsunami danger
How to protect drinking water
How to communicate with family
```

These can be stored in TXT/RAG documents.

## Live Information

Examples:

```text
Nearest shelter
Nearest hospital
Current pharmacy availability
Current evacuation orders
Current emergency numbers
Current facility status
Current tsunami warning
Current water advisory
```

These should come from current authoritative data whenever possible.

---

# 19. Data Validation

Before emergency information is provided to users, the system should check:

- Source
- Date accessed
- Data freshness
- Country
- Facility type
- Phone number
- Address
- Coordinates
- Duplicate records
- Missing fields
- Invalid records
- Conflicting information

For life-safety information, uncertainty should be explicitly communicated.

If reliable information cannot be obtained, the chatbot should say that it cannot verify the information rather than inventing an answer.

---

# 20. Data Cleaning Performed / Identified

The following types of content were identified for removal or correction:

| File | Issue | Action |
|---|---|---|
| `03_environmental_hazards.txt` | Munich Re/Bing advertising/search contamination | Remove |
| `04_shelter_evacuation.txt` | Commercial 5.11 Tactical backpack content | Remove |
| `08_trapped_person.txt` | NTSB Bristol gas-explosion case unrelated to earthquake trapped-person guidance | Remove |
| `08_trapped_person.txt` | CDC relief-worker travel/packing material | Remove |
| `05_global_emergency_numbers.txt` | Shifted/malformed ITU columns | Repair and validate |
| `05_emergency_contacts.txt` | Incomplete/malformed ITU extraction | Re-collect or repair |
| `10_food_and_water.txt` | Commercial emergency-kit/product content | Prefer removal/replacement |

Relevant overlapping material was **not** removed merely because another module covers the same subject.

For example:

- Tsunami information remains relevant to earthquakes.
- Fire/gas/electrical hazards remain relevant.
- Hospitals and pharmacies remain relevant to evacuation.
- Children, older adults, and people with disabilities remain relevant.
- Psychological response remains relevant after earthquakes.
- Floodwater remains relevant to water safety.

---

# 21. Source Metadata CSV

A source metadata CSV is also being prepared with this structure:

```csv
file_name,publisher,phase,language,link,date_accessed
```

Example:

```csv
FEMA-Earthquake-Guide.txt,FEMA,General,English,https://www.fema.gov/,2026-11-16
Ready-Gov-Earthquake-Prep.txt,Ready.gov,Before/During,English,https://www.ready.gov/earthquakes,2026-11-16
American-Red-Cross-Safety.txt,American Red Cross,After/Special Groups,English,https://www.redcross.org/get-help/how-to-prepare-for-emergencies/types-of-emergencies/earthquake.html,2026-11-16
USGS-Earthquake-Basics.txt,USGS,General/Myths,English,https://www.usgs.gov/programs/earthquake-hazards/science,2026-11-16
KMA-Korea-Disaster-Guide.txt,KMA / Ministry of the Interior and Safety (Korea),Local/Emergency,English/Korean,https://www.weather.go.kr/,2026-11-16
```

The CSV is intended to provide provenance for each knowledge document.

---

# 22. Important Safety Principle

This project is intended for emergency situations.

Therefore:

```text
Accuracy > Completeness
Verified information > Guessing
Current official information > Outdated information
Deterministic calculation > LLM estimation
Explicit uncertainty > False confidence
```

The chatbot should never invent emergency numbers, facility locations, medical instructions, evacuation orders, or current safety conditions.

---

# 23. Recommended Final Architecture

```text
                    USER
                      |
                      v
              Natural Language
                      |
                      v
              +---------------+
              |      LLM      |
              +---------------+
                 /         \
                /           \
               v             v
      STATIC KNOWLEDGE     LIVE DATA
      TXT / RAG            APIs / Sources
           |                    |
           |                    v
           |             Location / Status
           |                    |
           |                    v
           |             Distance Engine
           |                    |
           +---------+----------+
                     |
                     v
             Safety Validation
                     |
                     v
             Final LLM Response
```

The LLM provides language understanding and response composition.

It should **not** be the authoritative source for dynamically changing emergency information.

---

# 24. Current Project Status

### Completed / prepared

- Earthquake immediate-response knowledge
- First-aid/injury knowledge
- Environmental-hazard knowledge
- Shelter/evacuation knowledge
- Emergency-contact topic
- Global emergency-number collection design
- Tsunami knowledge
- Aftershock knowledge
- Trapped-person knowledge
- Family-reunification knowledge
- Food/water knowledge
- Source metadata structure
- Korea location-based facility architecture
- Static vs live data separation
- Data-quality review
- Identification of clearly unrelated content
- Identification of malformed global emergency-number data
- Identification of commercial/advertising contamination

### Still requiring validation/rework

- Complete global emergency-number dataset
- Repair/verification of malformed ITU records
- Complete Korea facility dataset
- Current facility status/availability
- Final cleaned TXT files
- Final source metadata CSV
- Automated validation of all emergency numbers and facilities

---

# 25. Final Principle

The objective is not simply to collect as much information as possible.

The objective is to build a **reliable emergency information system** where every important answer can be traced to an appropriate source and where the system knows when information is unavailable or needs to be checked in real time.