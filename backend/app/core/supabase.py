from supabase import create_client, Client
from app.core.config import settings

def get_supabase_client() -> Client:
    if not settings.SUPABASE_URL or not settings.SUPABASE_KEY:
        raise ValueError("Supabase credentials not configured in environment.")
    
    # Initialize the Supabase client
    supabase: Client = create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)
    return supabase

supabase_client = None

try:
    if settings.SUPABASE_URL and settings.SUPABASE_KEY:
        supabase_client = get_supabase_client()
except Exception as e:
    print(f"Warning: Failed to initialize Supabase client: {e}")
