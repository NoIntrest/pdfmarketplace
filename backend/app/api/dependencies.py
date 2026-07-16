from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.core.config import settings
from app.db.database import get_db
from app.db.models import User, UserRoleEnum
from app.core.supabase import supabase_client

oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_STR}/auth/login")

async def get_current_user(token: str = Depends(oauth2_scheme), db: AsyncSession = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    try:
        # Verify token with Supabase
        user_response = supabase_client.auth.get_user(jwt=token)
        if not user_response or not user_response.user:
            raise credentials_exception
            
        supabase_user = user_response.user
        email = supabase_user.email
        
        if not email:
            raise credentials_exception
            
    except Exception as e:
        print("Supabase auth error:", e)
        raise credentials_exception
    
    # Check if user exists in our local database
    result = await db.execute(select(User).filter(User.email == email))
    user = result.scalars().first()
    
    # If not, create them (Upsert)
    if user is None:
        metadata = supabase_user.user_metadata or {}
        user_name = metadata.get("full_name") or email.split("@")[0]
        user = User(
            id=supabase_user.id,
            email=email,
            name=user_name,
            role=UserRoleEnum.USER
        )
        db.add(user)
        await db.commit()
        await db.refresh(user)
        
    return user

async def get_current_admin(current_user: User = Depends(get_current_user)):
    if not current_user.role or (isinstance(current_user.role, str) and current_user.role.lower() != "admin") or (hasattr(current_user.role, 'value') and current_user.role.value.lower() != "admin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="The user doesn't have enough privileges"
        )
    return current_user
