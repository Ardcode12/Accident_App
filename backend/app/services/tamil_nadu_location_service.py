import asyncio
import re
from datetime import datetime

import httpx
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database import async_session_maker
from app.models.accident import Accident


TAMIL_NADU_DISTRICTS = [
    ("ARIYALUR", "Ariyalur", "அரியலூர்"),
    ("CHENGALPATTU", "Chengalpattu", "செங்கல்பட்டு"),
    ("CHENNAI", "Chennai", "சென்னை"),
    ("COIMBATORE", "Coimbatore", "கோயம்புத்தூர்"),
    ("CUDDALORE", "Cuddalore", "கடலூர்"),
    ("DHARMAPURI", "Dharmapuri", "தருமபுரி"),
    ("DINDIGUL", "Dindigul", "திண்டுக்கல்"),
    ("ERODE", "Erode", "ஈரோடு"),
    ("KALLAKURICHI", "Kallakurichi", "கள்ளக்குறிச்சி"),
    ("KANCHEEPURAM", "Kancheepuram", "காஞ்சிபுரம்"),
    ("KANNIYAKUMARI", "Kanniyakumari", "கன்னியாகுமரி"),
    ("KARUR", "Karur", "கரூர்"),
    ("KRISHNAGIRI", "Krishnagiri", "கிருஷ்ணகிரி"),
    ("MADURAI", "Madurai", "மதுரை"),
    ("MAYILADUTHURAI", "Mayiladuthurai", "மயிலாடுதுறை"),
    ("NAGAPATTINAM", "Nagapattinam", "நாகப்பட்டினம்"),
    ("NAMAKKAL", "Namakkal", "நாமக்கல்"),
    ("NILGIRIS", "The Nilgiris", "நீலகிரி"),
    ("PERAMBALUR", "Perambalur", "பெரம்பலூர்"),
    ("PUDUKKOTTAI", "Pudukkottai", "புதுக்கோட்டை"),
    ("RAMANATHAPURAM", "Ramanathapuram", "இராமநாதபுரம்"),
    ("RANIPET", "Ranipet", "இராணிப்பேட்டை"),
    ("SALEM", "Salem", "சேலம்"),
    ("SIVAGANGAI", "Sivaganga", "சிவகங்கை"),
    ("TENKASI", "Tenkasi", "தென்காசி"),
    ("THANJAVUR", "Thanjavur", "தஞ்சாவூர்"),
    ("THENI", "Theni", "தேனி"),
    ("THOOTHUKUDI", "Thoothukudi", "தூத்துக்குடி"),
    ("TIRUCHIRAPPALLI", "Tiruchirappalli", "திருச்சிராப்பள்ளி"),
    ("TIRUNELVELI", "Tirunelveli", "திருநெல்வேலி"),
    ("TIRUPATHUR", "Tirupathur", "திருப்பத்தூர்"),
    ("TIRUPPUR", "Tiruppur", "திருப்பூர்"),
    ("TIRUVALLUR", "Tiruvallur", "திருவள்ளூர்"),
    ("TIRUVANNAMALAI", "Tiruvannamalai", "திருவண்ணாமலை"),
    ("TIRUVARUR", "Tiruvarur", "திருவாரூர்"),
    ("VELLORE", "Vellore", "வேலூர்"),
    ("VILUPPURAM", "Viluppuram", "விழுப்புரம்"),
    ("VIRUDHUNAGAR", "Virudhunagar", "விருதுநகர்"),
]

DISTRICT_BY_CODE = {code: {"code": code, "name": name, "name_ta": name_ta} for code, name, name_ta in TAMIL_NADU_DISTRICTS}
DISTRICT_ALIASES = {
    "kanchipuram": "KANCHEEPURAM", "kancheepuram": "KANCHEEPURAM",
    "kanyakumari": "KANNIYAKUMARI", "kanniyakumari": "KANNIYAKUMARI",
    "nilgiris": "NILGIRIS", "the nilgiris": "NILGIRIS",
    "tuticorin": "THOOTHUKUDI", "thoothukudi": "THOOTHUKUDI",
    "trichy": "TIRUCHIRAPPALLI", "tiruchirapalli": "TIRUCHIRAPPALLI",
    "tiruchirappalli": "TIRUCHIRAPPALLI", "villupuram": "VILUPPURAM",
    "viluppuram": "VILUPPURAM", "tiruvallur": "TIRUVALLUR",
    "thiruvallur": "TIRUVALLUR", "tirupur": "TIRUPPUR", "tiruppur": "TIRUPPUR",
}
for code, name, _ in TAMIL_NADU_DISTRICTS:
    DISTRICT_ALIASES.setdefault(name.lower().replace("the ", ""), code)

_cache = {}
_lock = asyncio.Lock()


def _normalize_district(value):
    if not value:
        return None
    cleaned = re.sub(r"\s+district$", "", value.strip(), flags=re.IGNORECASE).lower()
    code = DISTRICT_ALIASES.get(cleaned)
    return DISTRICT_BY_CODE.get(code) if code else None


async def resolve_tamil_nadu_location(lat: float, lng: float):
    if lat == 0 or lng == 0:
        return {"geocode_status": "invalid"}
    if not (8.0 <= lat <= 13.7 and 76.1 <= lng <= 80.4):
        return {"geocode_status": "outside_scope"}

    key = (round(lat, 5), round(lng, 5))
    if key in _cache:
        return _cache[key]

    async with _lock:
        if key in _cache:
            return _cache[key]
        try:
            async with httpx.AsyncClient(timeout=12.0, headers={"User-Agent": "AccidentLink-TamilNadu-Admin/1.0"}) as client:
                response = await client.get(
                    "https://nominatim.openstreetmap.org/reverse",
                    params={"lat": lat, "lon": lng, "format": "jsonv2", "addressdetails": 1, "zoom": 18},
                )
                response.raise_for_status()
                payload = response.json()
            address = payload.get("address", {})
            state = address.get("state")
            if not state or "tamil nadu" not in state.lower():
                result = {"geocode_status": "outside_scope", "state_name": state}
            else:
                district = _normalize_district(address.get("state_district") or address.get("county"))
                locality = next((address.get(k) for k in ("city", "town", "municipality", "village", "suburb", "hamlet") if address.get(k)), None)
                result = {
                    "location_address": payload.get("display_name"),
                    "locality": locality,
                    "state_name": "Tamil Nadu",
                    "geocode_status": "resolved" if district else "district_unresolved",
                    "geocoder_provider": "OpenStreetMap Nominatim",
                }
                if district:
                    result.update({
                        "district_code": district["code"], "district_name": district["name"],
                        "district_name_ta": district["name_ta"], "region": district["name"],
                    })
            _cache[key] = result
            return result
        except (httpx.HTTPError, ValueError) as error:
            print(f"Reverse geocoding failed for ({lat}, {lng}): {error}")
            return {"geocode_status": "failed"}


async def enrich_accident_location(accident, db: AsyncSession):
    result = await resolve_tamil_nadu_location(accident.location_lat, accident.location_lng)
    for field, value in result.items():
        if value is not None and (field != "location_address" or not accident.location_address):
            setattr(accident, field, value)
    accident.geocoded_at = datetime.utcnow()
    await db.commit()
    await db.refresh(accident)
    return accident


async def enrich_accident_location_by_id(accident_id: int):
    """Enrich a committed accident without delaying emergency alert delivery."""
    async with async_session_maker() as db:
        result = await db.execute(select(Accident).where(Accident.id == accident_id))
        accident = result.scalar_one_or_none()
        if accident:
            await enrich_accident_location(accident, db)
