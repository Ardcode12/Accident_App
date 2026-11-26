"""
Service to fetch real hospitals from OpenStreetMap via the Overpass API.
Free, no API key or billing required.
"""
import httpx
import time
from typing import List, Dict, Optional
from geopy.distance import geodesic


OVERPASS_URLS = [
    "https://overpass.kumi.systems/api/interpreter",
    "https://overpass-api.de/api/interpreter",
]
LIVE_CACHE_TTL_SECONDS = 300
_live_cache = {}


async def fetch_nearby_hospitals_osm(
    lat: float,
    lng: float,
    radius_m: int = 10000,
    limit: int = 10,
) -> List[Dict]:
    """
    Fetch nearby hospitals from OpenStreetMap using Overpass API.

    Args:
        lat: Latitude of the search center
        lng: Longitude of the search center
        radius_m: Search radius in meters (default 10km)
        limit: Maximum number of results

    Returns:
        List of hospital dicts sorted by distance
    """
    cache_key = (round(lat, 3), round(lng, 3), radius_m, limit)
    cached = _live_cache.get(cache_key)
    if cached and time.monotonic() - cached[0] < LIVE_CACHE_TTL_SECONDS:
        return cached[1]

    # Query actual hospitals only; clinics and specialty offices are not suitable
    # ambulance destinations unless they are explicitly mapped as hospitals.
    query = f"""
    [out:json][timeout:30];
    (
      node["amenity"="hospital"](around:{radius_m},{lat},{lng});
      way["amenity"="hospital"](around:{radius_m},{lat},{lng});
      relation["amenity"="hospital"](around:{radius_m},{lat},{lng});
    );
    out center tags;
    """

    try:
        data = None
        headers = {"User-Agent": "EmergencyLink/1.0 hospital-navigation"}
        async with httpx.AsyncClient(timeout=15.0, headers=headers) as client:
            for overpass_url in OVERPASS_URLS:
                try:
                    response = await client.get(overpass_url, params={"data": query})
                    response.raise_for_status()
                    candidate = response.json()
                    if isinstance(candidate, dict) and "elements" in candidate:
                        data = candidate
                        break
                except (httpx.HTTPError, ValueError) as error:
                    print(f"Overpass endpoint failed ({overpass_url}): {error}")

        if data is None:
            return []

        hospitals = []
        seen_names = set()  # Deduplicate by name

        for element in data.get("elements", []):
            tags = element.get("tags", {})
            name = tags.get("name", "").strip()

            if not name:
                name = "Hospital"

            if name in seen_names:
                continue
            seen_names.add(name)

            # Get coordinates (for ways/relations, use "center")
            h_lat = element.get("lat") or element.get("center", {}).get("lat")
            h_lng = element.get("lon") or element.get("center", {}).get("lon")

            if h_lat is None or h_lng is None:
                continue

            # Calculate distance
            distance_km = geodesic((lat, lng), (h_lat, h_lng)).kilometers

            # Extract useful tags
            hospital = {
                "id": element.get("id"),
                "name": name,
                "address": _build_address(tags),
                "location_lat": h_lat,
                "location_lng": h_lng,
                "phone": tags.get("phone") or tags.get("contact:phone"),
                "emergency_phone": tags.get("emergency_phone") or tags.get("phone"),
                "emergency_available": tags.get("emergency") == "yes" or tags.get("amenity") == "hospital",
                "beds_available": _parse_int(tags.get("beds")),
                "has_trauma_center": "trauma" in name.lower() or tags.get("healthcare:speciality", "").find("trauma") >= 0,
                "has_icu": tags.get("healthcare:speciality", "").find("intensive") >= 0 or _parse_int(tags.get("beds", "0")) > 50,
                "distance_km": round(distance_km, 2),
                "created_at": "2026-01-01T00:00:00Z",  # Placeholder for schema compat
            }
            hospitals.append(hospital)

        # Sort by distance and limit
        hospitals.sort(key=lambda h: h["distance_km"])
        result = hospitals[:limit]
        _live_cache[cache_key] = (time.monotonic(), result)
        return result

    except Exception as e:
        print(f"Overpass API error: {e}")
        return []


def _build_address(tags: Dict) -> str:
    """Build a readable address from OSM tags."""
    parts = []
    for key in ["addr:full", "addr:street", "addr:housenumber", "addr:city", "addr:state", "addr:postcode"]:
        val = tags.get(key, "").strip()
        if val:
            parts.append(val)

    if parts:
        return ", ".join(parts)

    # Fallback to just the city/district
    return tags.get("addr:city", "") or tags.get("addr:district", "") or "Address not available"


def _parse_int(val: Optional[str]) -> Optional[int]:
    """Safely parse an integer from a tag value."""
    if not val:
        return None
    try:
        return int(val)
    except (ValueError, TypeError):
        return None
