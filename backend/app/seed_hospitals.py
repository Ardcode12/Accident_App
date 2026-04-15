"""
Seed script to populate the database with nearby hospitals.
Run with: python -m app.seed_hospitals
"""
import asyncio
from app.database import async_session_maker, create_tables
from app.models.hospital import Hospital
from sqlalchemy import select

# Hospitals near Coimbatore, Tamil Nadu (lat ~11.08, lng ~77.18)
SEED_HOSPITALS = [
    {
        "name": "Coimbatore Medical College Hospital",
        "address": "Avanashi Road, Peelamedu, Coimbatore, Tamil Nadu 641014",
        "location_lat": 11.0232,
        "location_lng": 77.0217,
        "phone": "0422-2301393",
        "emergency_phone": "108",
        "emergency_available": True,
        "beds_available": 120,
        "has_trauma_center": True,
        "has_icu": True,
    },
    {
        "name": "PSG Hospitals",
        "address": "Peelamedu, Avinashi Road, Coimbatore, Tamil Nadu 641004",
        "location_lat": 11.0249,
        "location_lng": 77.0499,
        "phone": "0422-2570170",
        "emergency_phone": "0422-2570170",
        "emergency_available": True,
        "beds_available": 200,
        "has_trauma_center": True,
        "has_icu": True,
    },
    {
        "name": "KG Hospital",
        "address": "5, Arts College Rd, Coimbatore, Tamil Nadu 641018",
        "location_lat": 11.0082,
        "location_lng": 76.9693,
        "phone": "0422-2215500",
        "emergency_phone": "0422-2215588",
        "emergency_available": True,
        "beds_available": 150,
        "has_trauma_center": True,
        "has_icu": True,
    },
    {
        "name": "Sri Ramakrishna Hospital",
        "address": "395, Sarojini Naidu Rd, Siddhapudur, Coimbatore, Tamil Nadu 641044",
        "location_lat": 11.0050,
        "location_lng": 76.9620,
        "phone": "0422-4500000",
        "emergency_phone": "0422-4500500",
        "emergency_available": True,
        "beds_available": 180,
        "has_trauma_center": True,
        "has_icu": True,
    },
    {
        "name": "Ganga Hospital",
        "address": "313, Mettupalayam Rd, Coimbatore, Tamil Nadu 641043",
        "location_lat": 11.0420,
        "location_lng": 76.9655,
        "phone": "0422-2485000",
        "emergency_phone": "0422-2485085",
        "emergency_available": True,
        "beds_available": 250,
        "has_trauma_center": True,
        "has_icu": True,
    },
    {
        "name": "Kovai Medical Center and Hospital (KMCH)",
        "address": "Post Box No.3209, Avanashi Rd, Coimbatore, Tamil Nadu 641014",
        "location_lat": 11.0275,
        "location_lng": 77.0309,
        "phone": "0422-4323800",
        "emergency_phone": "0422-4323888",
        "emergency_available": True,
        "beds_available": 300,
        "has_trauma_center": True,
        "has_icu": True,
    },
    {
        "name": "Royal Care Super Speciality Hospital",
        "address": "Neelambur, Sulur, Coimbatore, Tamil Nadu 641062",
        "location_lat": 11.0490,
        "location_lng": 77.1180,
        "phone": "0422-4202020",
        "emergency_phone": "0422-4202020",
        "emergency_available": True,
        "beds_available": 100,
        "has_trauma_center": False,
        "has_icu": True,
    },
    {
        "name": "G. Kuppuswamy Naidu Memorial Hospital",
        "address": "Post Box No. 6327, Pappanaicken Palayam, Coimbatore, Tamil Nadu 641037",
        "location_lat": 11.0168,
        "location_lng": 76.9854,
        "phone": "0422-2216213",
        "emergency_phone": "0422-2216213",
        "emergency_available": True,
        "beds_available": 90,
        "has_trauma_center": False,
        "has_icu": True,
    },
    {
        "name": "Gem Hospital",
        "address": "45, Pankaja Mills Rd, Lakshmi Mills Junction, Coimbatore, Tamil Nadu 641004",
        "location_lat": 11.0106,
        "location_lng": 76.9944,
        "phone": "0422-2320200",
        "emergency_phone": "0422-2320206",
        "emergency_available": True,
        "beds_available": 120,
        "has_trauma_center": False,
        "has_icu": True,
    },
    {
        "name": "Aravind Eye Hospital",
        "address": "Avinashi Rd, Coimbatore, Tamil Nadu 641014",
        "location_lat": 11.0260,
        "location_lng": 77.0390,
        "phone": "0422-4360400",
        "emergency_phone": "0422-4360400",
        "emergency_available": True,
        "beds_available": 80,
        "has_trauma_center": False,
        "has_icu": False,
    },
]


async def seed():
    await create_tables()
    async with async_session_maker() as session:
        # Check if hospitals already exist
        result = await session.execute(select(Hospital))
        existing = result.scalars().all()

        if existing:
            print(f"Database already has {len(existing)} hospitals. Skipping seed.")
            return

        for h_data in SEED_HOSPITALS:
            hospital = Hospital(**h_data)
            session.add(hospital)

        await session.commit()
        print(f"✅ Seeded {len(SEED_HOSPITALS)} hospitals successfully!")


if __name__ == "__main__":
    asyncio.run(seed())
