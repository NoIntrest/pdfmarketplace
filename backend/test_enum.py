from pydantic import BaseModel, ConfigDict
import enum

class UserRoleEnum(enum.Enum):
    USER = "USER"
    ADMIN = "ADMIN"

class UserMeResponse(BaseModel):
    id: str
    role: str
    model_config = ConfigDict(from_attributes=True)

class User:
    def __init__(self):
        self.id = "123"
        self.role = UserRoleEnum.ADMIN

u = User()
resp = UserMeResponse.model_validate(u)
print(resp.model_dump_json())
