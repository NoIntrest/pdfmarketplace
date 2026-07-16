import asyncio
import asyncpg

async def main():
    conn = await asyncpg.connect('postgresql://abhi:abhi@localhost/pdf_marketplace')
    rows = await conn.fetch("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'coupons';")
    for row in rows:
        print((row['column_name'], row['data_type']))
    await conn.close()

asyncio.run(main())
