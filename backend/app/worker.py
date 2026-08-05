import os
from arq.connections import RedisSettings
from dotenv import load_dotenv

load_dotenv()

async def generate_unboxing_story(ctx, order_id: str):
    """
    Background job to generate an unboxing story after payment succeeds.
    """
    print(f"[{order_id}] Generating unboxing story...")
    # TODO: Fetch order and certificate from DB.
    # TODO: Generate narrative using openai.
    # TODO: Save narrative to certificate unboxing_story field.
    return True

class WorkerSettings:
    functions = [generate_unboxing_story]
    redis_settings = RedisSettings.from_dsn(
        os.getenv('REDIS_URL', 'redis://localhost:6379')
    )
