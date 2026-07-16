import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, DateTime, ARRAY, JSON
from sqlalchemy.orm import relationship
from app.db.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    from sqlalchemy.dialects.postgresql import ENUM
    role = Column(ENUM("USER", "ADMIN", name="UserRole", create_type=False), default="USER")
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
    from sqlalchemy.dialects.postgresql import ENUM
    status = Column(ENUM("DRAFT", "PUBLISHED", "UNPUBLISHED", "HIDDEN", name="PdfStatus", create_type=False), default="DRAFT")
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
    from sqlalchemy.dialects.postgresql import ENUM
    status = Column(ENUM("PENDING", "PAID", "FAILED", "REFUNDED", name="OrderStatus", create_type=False), default="PAID")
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
