from pydantic import BaseModel, ConfigDict
import enum

class UserRoleEnum(enum.Enum):
    USER = "user_value"
    ADMIN = "admin_value"

class UserMeResponse(BaseModel):
    role: str
    model_config = ConfigDict(from_attributes=True)

class User1:
    role = UserRoleEnum.ADMIN

class User2:
    role = "ADMIN"

print("Enum obj:", UserMeResponse.model_validate(User1()).model_dump_json())
print("String obj:", UserMeResponse.model_validate(User2()).model_dump_json())
