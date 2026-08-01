import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, DateTime, ARRAY, JSON
from sqlalchemy.orm import relationship
from app.db.database import Base

import enum
from sqlalchemy.dialects.postgresql import ENUM

class UserRoleEnum(enum.Enum):
    USER = "USER"
    ADMIN = "ADMIN"
    user = "user"
    admin = "admin"

class PdfStatusEnum(enum.Enum):
    DRAFT = "DRAFT"
    PUBLISHED = "PUBLISHED"
    UNPUBLISHED = "UNPUBLISHED"
    HIDDEN = "HIDDEN"

class OrderStatusEnum(enum.Enum):
    PENDING = "PENDING"
    PAID = "PAID"
    FAILED = "FAILED"
    REFUNDED = "REFUNDED"

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, index=True)
    username = Column(String, unique=True, index=True, nullable=True)
    email = Column(String, unique=True, index=True)
    role = Column(ENUM(UserRoleEnum, name="UserRole"), default=UserRoleEnum.USER)
    createdAt = Column(DateTime, default=datetime.datetime.utcnow)
    updatedAt = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    purchases = relationship("Purchase", back_populates="user")
    bookmarks = relationship("Bookmark", back_populates="user")

class Category(Base):
    __tablename__ = "categories"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    slug = Column(String, unique=True, index=True)
    createdAt = Column(DateTime, default=datetime.datetime.utcnow)
    updatedAt = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    pdfs = relationship("PDF", back_populates="category")

class PDF(Base):
    __tablename__ = "pdfs"

    id = Column(String, primary_key=True, index=True)
    title = Column(String, index=True)
    description = Column(String)
    price = Column(Float)
    author = Column(String)
    categoryId = Column(String, ForeignKey("categories.id"))
    coverImageUrl = Column(String)
    createdAt = Column(DateTime, default=datetime.datetime.utcnow)
    featured = Column(Boolean, default=False)
    pageCount = Column(Integer, default=0)
    slug = Column(String, unique=True, index=True)
    status = Column(ENUM(PdfStatusEnum, name="PdfStatus"), default=PdfStatusEnum.DRAFT)
    storagePath = Column(String)
    tags = Column(ARRAY(String), default=list)
    updatedAt = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    category = relationship("Category", back_populates="pdfs")
    purchases = relationship("Purchase", back_populates="pdf")
    bookmarks = relationship("Bookmark", back_populates="pdf")

class Purchase(Base):
    __tablename__ = "purchases"

    id = Column(String, primary_key=True, index=True)
    userId = Column(String, ForeignKey("users.id"))
    pdfId = Column(String, ForeignKey("pdfs.id"))
    razorpayPaymentId = Column(String, index=True)
    razorpayOrderId = Column(String)
    razorpaySignature = Column(String)
    amountPaid = Column(Float)
    couponId = Column(String)
    status = Column(ENUM(OrderStatusEnum, name="OrderStatus"), default=OrderStatusEnum.PAID)
    createdAt = Column(DateTime, default=datetime.datetime.utcnow)
    updatedAt = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    user = relationship("User", back_populates="purchases")
    pdf = relationship("PDF", back_populates="purchases")

class Bookmark(Base):
    __tablename__ = "bookmarks"

    id = Column(String, primary_key=True, index=True)
    userId = Column(String, ForeignKey("users.id"))
    pdfId = Column(String, ForeignKey("pdfs.id"))
    createdAt = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="bookmarks")
    pdf = relationship("PDF", back_populates="bookmarks")

class Coupon(Base):
    __tablename__ = "coupons"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String, unique=True, index=True)
    discount_percentage = Column(Float)
    expiry_date = Column(DateTime)
    is_active = Column(Boolean, default=True)
