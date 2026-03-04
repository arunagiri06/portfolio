from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# ── Pydantic Models ──

class MemberCreate(BaseModel):
    name: str
    email: str
    phone: str
    gender: str = "Male"
    join_date: str = ""
    membership_plan: str = ""
    membership_status: str = "active"
    emergency_contact: str = ""
    notes: str = ""

class Member(MemberCreate):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class TrainerCreate(BaseModel):
    name: str
    email: str
    phone: str
    specialization: str = ""
    experience_years: int = 0
    salary: float = 0
    status: str = "active"
    bio: str = ""

class Trainer(TrainerCreate):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class ClassCreate(BaseModel):
    name: str
    trainer_name: str = ""
    day_of_week: str = ""
    start_time: str = ""
    end_time: str = ""
    capacity: int = 20
    enrolled: int = 0
    class_type: str = ""
    description: str = ""

class GymClass(ClassCreate):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class PlanCreate(BaseModel):
    name: str
    duration_months: int = 1
    price: float = 0
    features: str = ""
    status: str = "active"

class MembershipPlan(PlanCreate):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class PaymentCreate(BaseModel):
    member_name: str
    amount: float
    payment_date: str = ""
    payment_method: str = "cash"
    plan_name: str = ""
    status: str = "paid"
    notes: str = ""

class Payment(PaymentCreate):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# ── Members CRUD ──

@api_router.get("/members", response_model=List[Member])
async def get_members():
    items = await db.members.find({}, {"_id": 0}).to_list(1000)
    return items

@api_router.post("/members", response_model=Member)
async def create_member(data: MemberCreate):
    obj = Member(**data.model_dump())
    doc = obj.model_dump()
    await db.members.insert_one(doc)
    doc.pop("_id", None)
    return doc

@api_router.put("/members/{member_id}", response_model=Member)
async def update_member(member_id: str, data: MemberCreate):
    update_data = data.model_dump()
    result = await db.members.find_one_and_update(
        {"id": member_id}, {"$set": update_data}, return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Member not found")
    result.pop("_id", None)
    return result

@api_router.delete("/members/{member_id}")
async def delete_member(member_id: str):
    result = await db.members.delete_one({"id": member_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Member not found")
    return {"message": "Member deleted"}

# ── Trainers CRUD ──

@api_router.get("/trainers", response_model=List[Trainer])
async def get_trainers():
    items = await db.trainers.find({}, {"_id": 0}).to_list(1000)
    return items

@api_router.post("/trainers", response_model=Trainer)
async def create_trainer(data: TrainerCreate):
    obj = Trainer(**data.model_dump())
    doc = obj.model_dump()
    await db.trainers.insert_one(doc)
    doc.pop("_id", None)
    return doc

@api_router.put("/trainers/{trainer_id}", response_model=Trainer)
async def update_trainer(trainer_id: str, data: TrainerCreate):
    update_data = data.model_dump()
    result = await db.trainers.find_one_and_update(
        {"id": trainer_id}, {"$set": update_data}, return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Trainer not found")
    result.pop("_id", None)
    return result

@api_router.delete("/trainers/{trainer_id}")
async def delete_trainer(trainer_id: str):
    result = await db.trainers.delete_one({"id": trainer_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Trainer not found")
    return {"message": "Trainer deleted"}

# ── Classes CRUD ──

@api_router.get("/classes", response_model=List[GymClass])
async def get_classes():
    items = await db.classes.find({}, {"_id": 0}).to_list(1000)
    return items

@api_router.post("/classes", response_model=GymClass)
async def create_class(data: ClassCreate):
    obj = GymClass(**data.model_dump())
    doc = obj.model_dump()
    await db.classes.insert_one(doc)
    doc.pop("_id", None)
    return doc

@api_router.put("/classes/{class_id}", response_model=GymClass)
async def update_class(class_id: str, data: ClassCreate):
    update_data = data.model_dump()
    result = await db.classes.find_one_and_update(
        {"id": class_id}, {"$set": update_data}, return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Class not found")
    result.pop("_id", None)
    return result

@api_router.delete("/classes/{class_id}")
async def delete_class(class_id: str):
    result = await db.classes.delete_one({"id": class_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Class not found")
    return {"message": "Class deleted"}

# ── Plans CRUD ──

@api_router.get("/plans", response_model=List[MembershipPlan])
async def get_plans():
    items = await db.plans.find({}, {"_id": 0}).to_list(1000)
    return items

@api_router.post("/plans", response_model=MembershipPlan)
async def create_plan(data: PlanCreate):
    obj = MembershipPlan(**data.model_dump())
    doc = obj.model_dump()
    await db.plans.insert_one(doc)
    doc.pop("_id", None)
    return doc

@api_router.put("/plans/{plan_id}", response_model=MembershipPlan)
async def update_plan(plan_id: str, data: PlanCreate):
    update_data = data.model_dump()
    result = await db.plans.find_one_and_update(
        {"id": plan_id}, {"$set": update_data}, return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Plan not found")
    result.pop("_id", None)
    return result

@api_router.delete("/plans/{plan_id}")
async def delete_plan(plan_id: str):
    result = await db.plans.delete_one({"id": plan_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Plan not found")
    return {"message": "Plan deleted"}

# ── Payments CRUD ──

@api_router.get("/payments", response_model=List[Payment])
async def get_payments():
    items = await db.payments.find({}, {"_id": 0}).to_list(1000)
    return items

@api_router.post("/payments", response_model=Payment)
async def create_payment(data: PaymentCreate):
    obj = Payment(**data.model_dump())
    doc = obj.model_dump()
    await db.payments.insert_one(doc)
    doc.pop("_id", None)
    return doc

@api_router.delete("/payments/{payment_id}")
async def delete_payment(payment_id: str):
    result = await db.payments.delete_one({"id": payment_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Payment not found")
    return {"message": "Payment deleted"}

# ── Dashboard Stats ──

@api_router.get("/dashboard/stats")
async def get_dashboard_stats():
    total_members = await db.members.count_documents({})
    active_members = await db.members.count_documents({"membership_status": "active"})
    total_trainers = await db.trainers.count_documents({})
    total_classes = await db.classes.count_documents({})

    payments = await db.payments.find({}, {"_id": 0}).to_list(10000)
    total_revenue = sum(p.get("amount", 0) for p in payments if p.get("status") == "paid")

    recent_payments = await db.payments.find({}, {"_id": 0}).sort("created_at", -1).to_list(5)
    recent_members = await db.members.find({}, {"_id": 0}).sort("created_at", -1).to_list(5)

    # Membership status distribution
    expired = await db.members.count_documents({"membership_status": "expired"})
    frozen = await db.members.count_documents({"membership_status": "frozen"})

    # Plan distribution
    plans = await db.plans.find({}, {"_id": 0}).to_list(100)
    plan_names = [p["name"] for p in plans]
    plan_counts = []
    for pname in plan_names:
        count = await db.members.count_documents({"membership_plan": pname})
        plan_counts.append({"name": pname, "count": count})

    return {
        "total_members": total_members,
        "active_members": active_members,
        "expired_members": expired,
        "frozen_members": frozen,
        "total_trainers": total_trainers,
        "total_classes": total_classes,
        "total_revenue": total_revenue,
        "recent_payments": recent_payments,
        "recent_members": recent_members,
        "plan_distribution": plan_counts,
        "membership_status": [
            {"name": "Active", "value": active_members},
            {"name": "Expired", "value": expired},
            {"name": "Frozen", "value": frozen},
        ],
    }

# ── Seed Data ──

@api_router.post("/seed")
async def seed_data():
    members_count = await db.members.count_documents({})
    if members_count > 0:
        return {"message": "Data already exists"}

    plans_data = [
        {"id": str(uuid.uuid4()), "name": "Basic Monthly", "duration_months": 1, "price": 29.99, "features": "Gym access, Locker", "status": "active", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Pro Quarterly", "duration_months": 3, "price": 79.99, "features": "Gym access, Classes, Locker, Sauna", "status": "active", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Elite Annual", "duration_months": 12, "price": 249.99, "features": "Unlimited access, All classes, Personal trainer, Sauna, Pool", "status": "active", "created_at": datetime.now(timezone.utc).isoformat()},
    ]
    await db.plans.insert_many(plans_data)

    trainers_data = [
        {"id": str(uuid.uuid4()), "name": "Marcus Steel", "email": "marcus@ironforge.com", "phone": "555-0101", "specialization": "Strength Training", "experience_years": 8, "salary": 4500, "status": "active", "bio": "NSCA certified strength coach", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Sarah Chen", "email": "sarah@ironforge.com", "phone": "555-0102", "specialization": "HIIT & Cardio", "experience_years": 5, "salary": 4000, "status": "active", "bio": "ACE certified group fitness instructor", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Jake Morrison", "email": "jake@ironforge.com", "phone": "555-0103", "specialization": "CrossFit", "experience_years": 6, "salary": 4200, "status": "active", "bio": "CrossFit Level 3 trainer", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Lisa Park", "email": "lisa@ironforge.com", "phone": "555-0104", "specialization": "Yoga & Flexibility", "experience_years": 10, "salary": 3800, "status": "active", "bio": "RYT-500 yoga teacher", "created_at": datetime.now(timezone.utc).isoformat()},
    ]
    await db.trainers.insert_many(trainers_data)

    members_data = [
        {"id": str(uuid.uuid4()), "name": "Alex Johnson", "email": "alex@email.com", "phone": "555-1001", "gender": "Male", "join_date": "2025-01-15", "membership_plan": "Elite Annual", "membership_status": "active", "emergency_contact": "555-9001", "notes": "", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Emily Davis", "email": "emily@email.com", "phone": "555-1002", "gender": "Female", "join_date": "2025-02-01", "membership_plan": "Pro Quarterly", "membership_status": "active", "emergency_contact": "555-9002", "notes": "", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Ryan Cooper", "email": "ryan@email.com", "phone": "555-1003", "gender": "Male", "join_date": "2024-11-10", "membership_plan": "Basic Monthly", "membership_status": "expired", "emergency_contact": "555-9003", "notes": "Interested in renewal", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Mia Thompson", "email": "mia@email.com", "phone": "555-1004", "gender": "Female", "join_date": "2025-03-20", "membership_plan": "Elite Annual", "membership_status": "active", "emergency_contact": "555-9004", "notes": "", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Chris Walker", "email": "chris@email.com", "phone": "555-1005", "gender": "Male", "join_date": "2025-01-05", "membership_plan": "Pro Quarterly", "membership_status": "active", "emergency_contact": "555-9005", "notes": "", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Sofia Martinez", "email": "sofia@email.com", "phone": "555-1006", "gender": "Female", "join_date": "2024-09-01", "membership_plan": "Basic Monthly", "membership_status": "frozen", "emergency_contact": "555-9006", "notes": "On medical leave", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Daniel Kim", "email": "daniel@email.com", "phone": "555-1007", "gender": "Male", "join_date": "2025-04-01", "membership_plan": "Elite Annual", "membership_status": "active", "emergency_contact": "555-9007", "notes": "", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Olivia Brown", "email": "olivia@email.com", "phone": "555-1008", "gender": "Female", "join_date": "2025-02-14", "membership_plan": "Pro Quarterly", "membership_status": "active", "emergency_contact": "555-9008", "notes": "", "created_at": datetime.now(timezone.utc).isoformat()},
    ]
    await db.members.insert_many(members_data)

    classes_data = [
        {"id": str(uuid.uuid4()), "name": "Power Lifting", "trainer_name": "Marcus Steel", "day_of_week": "Monday", "start_time": "06:00", "end_time": "07:00", "capacity": 15, "enrolled": 12, "class_type": "Strength", "description": "Heavy compound lifts", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "HIIT Blast", "trainer_name": "Sarah Chen", "day_of_week": "Tuesday", "start_time": "07:00", "end_time": "08:00", "capacity": 25, "enrolled": 20, "class_type": "Cardio", "description": "High intensity interval training", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "CrossFit WOD", "trainer_name": "Jake Morrison", "day_of_week": "Wednesday", "start_time": "06:00", "end_time": "07:00", "capacity": 20, "enrolled": 18, "class_type": "CrossFit", "description": "Workout of the day", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Yoga Flow", "trainer_name": "Lisa Park", "day_of_week": "Thursday", "start_time": "08:00", "end_time": "09:00", "capacity": 30, "enrolled": 22, "class_type": "Yoga", "description": "Vinyasa flow for all levels", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Boxing Fit", "trainer_name": "Marcus Steel", "day_of_week": "Friday", "start_time": "17:00", "end_time": "18:00", "capacity": 20, "enrolled": 15, "class_type": "Combat", "description": "Boxing fundamentals and conditioning", "created_at": datetime.now(timezone.utc).isoformat()},
    ]
    await db.classes.insert_many(classes_data)

    payments_data = [
        {"id": str(uuid.uuid4()), "member_name": "Alex Johnson", "amount": 249.99, "payment_date": "2025-01-15", "payment_method": "card", "plan_name": "Elite Annual", "status": "paid", "notes": "", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "member_name": "Emily Davis", "amount": 79.99, "payment_date": "2025-02-01", "payment_method": "card", "plan_name": "Pro Quarterly", "status": "paid", "notes": "", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "member_name": "Mia Thompson", "amount": 249.99, "payment_date": "2025-03-20", "payment_method": "bank_transfer", "plan_name": "Elite Annual", "status": "paid", "notes": "", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "member_name": "Chris Walker", "amount": 79.99, "payment_date": "2025-01-05", "payment_method": "card", "plan_name": "Pro Quarterly", "status": "paid", "notes": "", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "member_name": "Daniel Kim", "amount": 249.99, "payment_date": "2025-04-01", "payment_method": "cash", "plan_name": "Elite Annual", "status": "paid", "notes": "", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "member_name": "Olivia Brown", "amount": 79.99, "payment_date": "2025-02-14", "payment_method": "card", "plan_name": "Pro Quarterly", "status": "paid", "notes": "", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "member_name": "Ryan Cooper", "amount": 29.99, "payment_date": "2024-11-10", "payment_method": "cash", "plan_name": "Basic Monthly", "status": "paid", "notes": "", "created_at": datetime.now(timezone.utc).isoformat()},
    ]
    await db.payments.insert_many(payments_data)

    return {"message": "Seed data created successfully"}

# ── Root ──

@api_router.get("/")
async def root():
    return {"message": "IronForge Gym Management API"}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
