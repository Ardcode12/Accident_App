"""Resolve readable locations and Tamil Nadu districts for existing accidents."""
import asyncio

from sqlalchemy import select

from app.database import async_session_maker, create_tables
from app.models.accident import Accident
from app.services.tamil_nadu_location_service import enrich_accident_location


async def run():
    await create_tables()
    async with async_session_maker() as db:
        result = await db.execute(
            select(Accident)
            .where(
                (Accident.geocode_status.is_(None))
                | Accident.geocode_status.in_(["pending", "failed", "district_unresolved"])
            )
            .order_by(Accident.id)
        )
        accidents = result.scalars().all()
        counts = {}

        for index, accident in enumerate(accidents, 1):
            await enrich_accident_location(accident, db)
            state = accident.geocode_status or "failed"
            counts[state] = counts.get(state, 0) + 1
            print(f"[{index}/{len(accidents)}] Accident #{accident.id}: {state} {accident.district_name or ''}")
            await asyncio.sleep(1.05)

        print("Backfill complete:", counts)


if __name__ == "__main__":
    asyncio.run(run())
