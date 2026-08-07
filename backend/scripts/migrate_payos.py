import os
import sys
import random
from dotenv import load_dotenv

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
load_dotenv()

from app.core.database import engine
from sqlalchemy import text

def migrate():
    with engine.begin() as conn:
        print("Altering payments table...")
        # Ignore errors if columns already exist or don't exist
        try:
            conn.execute(text("ALTER TABLE payments DROP COLUMN stripe_session_id;"))
        except Exception as e:
            print(f"Ignore: {e}")
            
        try:
            conn.execute(text("ALTER TABLE payments ADD COLUMN payos_order_code BIGINT UNIQUE;"))
        except Exception as e:
            print(f"Ignore: {e}")
            
        try:
            conn.execute(text("ALTER TABLE payments ADD COLUMN payment_link_id VARCHAR(255) UNIQUE;"))
        except Exception as e:
            print(f"Ignore: {e}")
            
        print("Adjusting star_inventory prices to 1000-5000 VND...")
        # Set base_price to random value between 1000 and 5000
        # We can just use SQL random()
        conn.execute(text("UPDATE star_inventory SET base_price = floor(random() * (5000 - 1000 + 1) + 1000);"))
        
        print("Migration complete!")

if __name__ == "__main__":
    migrate()
