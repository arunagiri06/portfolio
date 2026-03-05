from fastapi import FastAPI, APIRouter, HTTPException, Header, UploadFile, File, Request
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
from jose import jwt
import base64
from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# ── Auth Config ──
JWT_SECRET = os.environ["JWT_SECRET"]
ADMIN_USERNAME = os.environ["ADMIN_USERNAME"]
ADMIN_PASSWORD = os.environ["ADMIN_PASSWORD"]

async def get_current_admin(authorization: str = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    token = authorization.split(" ")[1]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        return payload
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

# ── Pydantic Models ──

class LoginRequest(BaseModel):
    username: str
    password: str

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
    height_cm: float = 0
    weight_kg: float = 0
    blood_group: str = ""
    medical_conditions: str = ""
    fitness_goal: str = ""

class Member(MemberCreate):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    qr_code: str = Field(default_factory=lambda: str(uuid.uuid4())[:8].upper())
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
    qr_code: str = Field(default_factory=lambda: "TR" + str(uuid.uuid4())[:6].upper())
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

class AttendanceCreate(BaseModel):
    member_id: str = ""
    member_name: str = ""
    qr_code: str = ""
    attendance_type: str = "member"

class Attendance(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    member_id: str = ""
    member_name: str = ""
    qr_code: str = ""
    attendance_type: str = "member"
    check_in: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    check_out: str = ""
    date: str = Field(default_factory=lambda: datetime.now(timezone.utc).strftime("%Y-%m-%d"))

class WorkoutCreate(BaseModel):
    name: str
    trainer_name: str = ""
    exercises: str = ""
    duration_min: int = 30
    difficulty: str = "intermediate"
    description: str = ""
    assigned_members: str = ""

class Workout(WorkoutCreate):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class BMRRequest(BaseModel):
    age: int
    gender: str
    weight_kg: float
    height_cm: float
    activity_level: str = "moderate"

class CalorieLogCreate(BaseModel):
    member_name: str = ""
    date: str = ""
    items: str = ""
    total_calories: float = 0
    notes: str = ""

class CalorieLog(CalorieLogCreate):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class FeedbackCreate(BaseModel):
    member_name: str
    email: str = ""
    rating: int = 5
    message: str
    category: str = "general"

class Feedback(FeedbackCreate):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    status: str = "new"
    admin_reply: str = ""
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class Notification(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    message: str
    type: str = "info"
    read: bool = False
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class PhotoAnalyzeRequest(BaseModel):
    image_base64: str

class QREntryCreate(BaseModel):
    name: str
    entry_type: str = "member"

class QREntry(QREntryCreate):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    qr_code: str = Field(default_factory=lambda: str(uuid.uuid4())[:8].upper())
    status: str = "active"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class BulkQRRequest(BaseModel):
    names: str
    entry_type: str = "member"

# ── Auth ──

@api_router.post("/auth/login")
async def login(data: LoginRequest):
    if data.username == ADMIN_USERNAME and data.password == ADMIN_PASSWORD:
        token = jwt.encode(
            {"username": ADMIN_USERNAME, "role": "admin", "exp": datetime.now(timezone.utc).timestamp() + 86400},
            JWT_SECRET, algorithm="HS256"
        )
        return {"token": token, "username": ADMIN_USERNAME, "role": "admin"}
    raise HTTPException(status_code=401, detail="Invalid username or password")

@api_router.get("/auth/verify")
async def verify_auth(authorization: str = Header(None)):
    admin = await get_current_admin(authorization)
    return {"valid": True, "username": admin.get("username")}

# ── Members CRUD ──

@api_router.get("/members", response_model=List[Member])
async def get_members():
    items = await db.members.find({}, {"_id": 0}).to_list(1000)
    return items

@api_router.post("/members", response_model=Member)
async def create_member(data: MemberCreate, authorization: str = Header(None)):
    await get_current_admin(authorization)
    obj = Member(**data.model_dump())
    doc = obj.model_dump()
    await db.members.insert_one(doc)
    doc.pop("_id", None)
    await db.notifications.insert_one(Notification(title="New Member", message=f"{data.name} has been registered", type="member").model_dump())
    return doc

@api_router.put("/members/{member_id}", response_model=Member)
async def update_member(member_id: str, data: MemberCreate, authorization: str = Header(None)):
    await get_current_admin(authorization)
    update_data = data.model_dump()
    result = await db.members.find_one_and_update(
        {"id": member_id}, {"$set": update_data}, return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Member not found")
    result.pop("_id", None)
    return result

@api_router.delete("/members/{member_id}")
async def delete_member(member_id: str, authorization: str = Header(None)):
    await get_current_admin(authorization)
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
async def create_trainer(data: TrainerCreate, authorization: str = Header(None)):
    await get_current_admin(authorization)
    obj = Trainer(**data.model_dump())
    doc = obj.model_dump()
    await db.trainers.insert_one(doc)
    doc.pop("_id", None)
    return doc

@api_router.put("/trainers/{trainer_id}", response_model=Trainer)
async def update_trainer(trainer_id: str, data: TrainerCreate, authorization: str = Header(None)):
    await get_current_admin(authorization)
    update_data = data.model_dump()
    result = await db.trainers.find_one_and_update(
        {"id": trainer_id}, {"$set": update_data}, return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Trainer not found")
    result.pop("_id", None)
    return result

@api_router.delete("/trainers/{trainer_id}")
async def delete_trainer(trainer_id: str, authorization: str = Header(None)):
    await get_current_admin(authorization)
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
async def create_class(data: ClassCreate, authorization: str = Header(None)):
    await get_current_admin(authorization)
    obj = GymClass(**data.model_dump())
    doc = obj.model_dump()
    await db.classes.insert_one(doc)
    doc.pop("_id", None)
    return doc

@api_router.put("/classes/{class_id}", response_model=GymClass)
async def update_class(class_id: str, data: ClassCreate, authorization: str = Header(None)):
    await get_current_admin(authorization)
    update_data = data.model_dump()
    result = await db.classes.find_one_and_update(
        {"id": class_id}, {"$set": update_data}, return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Class not found")
    result.pop("_id", None)
    return result

@api_router.delete("/classes/{class_id}")
async def delete_class(class_id: str, authorization: str = Header(None)):
    await get_current_admin(authorization)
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
async def create_plan(data: PlanCreate, authorization: str = Header(None)):
    await get_current_admin(authorization)
    obj = MembershipPlan(**data.model_dump())
    doc = obj.model_dump()
    await db.plans.insert_one(doc)
    doc.pop("_id", None)
    return doc

@api_router.put("/plans/{plan_id}", response_model=MembershipPlan)
async def update_plan(plan_id: str, data: PlanCreate, authorization: str = Header(None)):
    await get_current_admin(authorization)
    update_data = data.model_dump()
    result = await db.plans.find_one_and_update(
        {"id": plan_id}, {"$set": update_data}, return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Plan not found")
    result.pop("_id", None)
    return result

@api_router.delete("/plans/{plan_id}")
async def delete_plan(plan_id: str, authorization: str = Header(None)):
    await get_current_admin(authorization)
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
async def create_payment(data: PaymentCreate, authorization: str = Header(None)):
    await get_current_admin(authorization)
    obj = Payment(**data.model_dump())
    doc = obj.model_dump()
    await db.payments.insert_one(doc)
    doc.pop("_id", None)
    await db.notifications.insert_one(Notification(title="Payment Received", message=f"₹{data.amount} from {data.member_name}", type="payment").model_dump())
    return doc

@api_router.delete("/payments/{payment_id}")
async def delete_payment(payment_id: str, authorization: str = Header(None)):
    await get_current_admin(authorization)
    result = await db.payments.delete_one({"id": payment_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Payment not found")
    return {"message": "Payment deleted"}

# ── Stripe Checkout ──

class StripeCheckoutRequest(BaseModel):
    plan_id: str
    origin_url: str

@api_router.post("/stripe/checkout")
async def create_stripe_checkout(data: StripeCheckoutRequest):
    plan = await db.plans.find_one({"id": data.plan_id}, {"_id": 0})
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")

    stripe_api_key = os.environ.get("STRIPE_API_KEY")
    if not stripe_api_key:
        raise HTTPException(status_code=500, detail="Stripe not configured")

    success_url = f"{data.origin_url}/payment-success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{data.origin_url}/portal"

    webhook_url = f"{data.origin_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=stripe_api_key, webhook_url=webhook_url)

    amount = float(plan["price"])
    if amount < 50.0:
        raise HTTPException(status_code=400, detail="Minimum payment amount is ₹50. Please contact the gym for this plan.")
    checkout_request = CheckoutSessionRequest(
        amount=amount,
        currency="inr",
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={
            "plan_id": plan["id"],
            "plan_name": plan["name"],
            "duration_months": str(plan.get("duration_months", 1)),
        }
    )
    session: CheckoutSessionResponse = await stripe_checkout.create_checkout_session(checkout_request)

    txn = {
        "id": str(uuid.uuid4()),
        "session_id": session.session_id,
        "plan_id": plan["id"],
        "plan_name": plan["name"],
        "amount": amount,
        "currency": "inr",
        "payment_status": "pending",
        "status": "initiated",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.payment_transactions.insert_one(txn)

    return {"url": session.url, "session_id": session.session_id}

@api_router.get("/stripe/status/{session_id}")
async def get_stripe_status(session_id: str):
    stripe_api_key = os.environ.get("STRIPE_API_KEY")
    if not stripe_api_key:
        raise HTTPException(status_code=500, detail="Stripe not configured")

    stripe_checkout = StripeCheckout(api_key=stripe_api_key, webhook_url="")
    checkout_status: CheckoutStatusResponse = await stripe_checkout.get_checkout_status(session_id)

    existing = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
    if existing and existing.get("payment_status") != "paid":
        new_status = checkout_status.payment_status
        await db.payment_transactions.update_one(
            {"session_id": session_id},
            {"$set": {"payment_status": new_status, "status": checkout_status.status}}
        )
        if new_status == "paid" and existing.get("payment_status") != "paid":
            payment_doc = Payment(
                member_name="Online Payment",
                amount=existing["amount"],
                payment_date=datetime.now(timezone.utc).strftime("%Y-%m-%d"),
                payment_method="stripe",
                plan_name=existing.get("plan_name", ""),
                status="paid",
                notes=f"Stripe session: {session_id}"
            ).model_dump()
            await db.payments.insert_one(payment_doc)
            await db.notifications.insert_one(Notification(
                title="Online Payment", message=f"₹{existing['amount']} received for {existing.get('plan_name', 'plan')}", type="payment"
            ).model_dump())

    return {
        "status": checkout_status.status,
        "payment_status": checkout_status.payment_status,
        "amount_total": checkout_status.amount_total,
        "currency": checkout_status.currency,
    }

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    body = await request.body()
    sig = request.headers.get("Stripe-Signature", "")
    stripe_api_key = os.environ.get("STRIPE_API_KEY")
    if not stripe_api_key:
        return {"status": "ignored"}
    try:
        stripe_checkout = StripeCheckout(api_key=stripe_api_key, webhook_url="")
        webhook_response = await stripe_checkout.handle_webhook(body, sig)
        if webhook_response and webhook_response.payment_status == "paid":
            existing = await db.payment_transactions.find_one({"session_id": webhook_response.session_id}, {"_id": 0})
            if existing and existing.get("payment_status") != "paid":
                await db.payment_transactions.update_one(
                    {"session_id": webhook_response.session_id},
                    {"$set": {"payment_status": "paid", "status": "complete"}}
                )
        return {"status": "ok"}
    except Exception:
        return {"status": "error"}

# ── Attendance ──

@api_router.post("/attendance/checkin")
async def checkin_by_qr(data: AttendanceCreate, authorization: str = Header(None)):
    await get_current_admin(authorization)
    person = None
    att_type = data.attendance_type or "member"
    if data.qr_code:
        if att_type == "trainer":
            person = await db.trainers.find_one({"$or": [{"qr_code": data.qr_code}, {"id": data.qr_code}]}, {"_id": 0})
        else:
            person = await db.members.find_one({"qr_code": data.qr_code}, {"_id": 0})
        if not person:
            qr_entry = await db.qr_registry.find_one({"qr_code": data.qr_code, "status": "active"}, {"_id": 0})
            if qr_entry:
                person = {"id": qr_entry["id"], "name": qr_entry["name"], "qr_code": qr_entry["qr_code"]}
                att_type = qr_entry.get("entry_type", att_type)
    elif data.member_id:
        if att_type == "trainer":
            person = await db.trainers.find_one({"id": data.member_id}, {"_id": 0})
        else:
            person = await db.members.find_one({"id": data.member_id}, {"_id": 0})
    if not person:
        raise HTTPException(status_code=404, detail="Invalid QR Code - This QR code is not registered in the system")
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    existing = await db.attendance.find_one({"member_id": person.get("id", ""), "date": today, "check_out": "", "attendance_type": att_type}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Already checked in today. Check out first.")
    att = Attendance(member_id=person.get("id", ""), member_name=person["name"], qr_code=person.get("qr_code", ""), attendance_type=att_type)
    doc = att.model_dump()
    await db.attendance.insert_one(doc)
    doc.pop("_id", None)
    return doc

@api_router.post("/attendance/checkout/{attendance_id}")
async def checkout(attendance_id: str, authorization: str = Header(None)):
    await get_current_admin(authorization)
    now = datetime.now(timezone.utc).isoformat()
    result = await db.attendance.find_one_and_update(
        {"id": attendance_id, "check_out": ""},
        {"$set": {"check_out": now}},
        return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Attendance record not found or already checked out")
    result.pop("_id", None)
    return result

@api_router.get("/attendance")
async def get_attendance(date: str = "", attendance_type: str = ""):
    query = {}
    if date:
        query["date"] = date
    if attendance_type:
        query["attendance_type"] = attendance_type
    items = await db.attendance.find(query, {"_id": 0}).sort("check_in", -1).to_list(1000)
    return items

@api_router.get("/attendance/member/{member_id}")
async def get_member_attendance(member_id: str):
    items = await db.attendance.find({"member_id": member_id}, {"_id": 0}).sort("check_in", -1).to_list(100)
    return items

@api_router.get("/attendance/today/count")
async def get_today_attendance_count():
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    member_count = await db.attendance.count_documents({"date": today, "attendance_type": "member"})
    trainer_count = await db.attendance.count_documents({"date": today, "attendance_type": "trainer"})
    members_in = await db.attendance.count_documents({"date": today, "check_out": "", "attendance_type": "member"})
    trainers_in = await db.attendance.count_documents({"date": today, "check_out": "", "attendance_type": "trainer"})
    return {"date": today, "member_checkins": member_count, "trainer_checkins": trainer_count, "members_in_gym": members_in, "trainers_in_gym": trainers_in}

# ── Workouts CRUD ──

@api_router.get("/workouts")
async def get_workouts():
    items = await db.workouts.find({}, {"_id": 0}).to_list(1000)
    return items

@api_router.post("/workouts")
async def create_workout(data: WorkoutCreate, authorization: str = Header(None)):
    await get_current_admin(authorization)
    obj = Workout(**data.model_dump())
    doc = obj.model_dump()
    await db.workouts.insert_one(doc)
    doc.pop("_id", None)
    return doc

@api_router.put("/workouts/{workout_id}")
async def update_workout(workout_id: str, data: WorkoutCreate, authorization: str = Header(None)):
    await get_current_admin(authorization)
    update_data = data.model_dump()
    result = await db.workouts.find_one_and_update(
        {"id": workout_id}, {"$set": update_data}, return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Workout not found")
    result.pop("_id", None)
    return result

@api_router.delete("/workouts/{workout_id}")
async def delete_workout(workout_id: str, authorization: str = Header(None)):
    await get_current_admin(authorization)
    result = await db.workouts.delete_one({"id": workout_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Workout not found")
    return {"message": "Workout deleted"}

# ── Calorie Calculator ──

@api_router.post("/calorie/calculate-bmr")
async def calculate_bmr(data: BMRRequest):
    if data.gender.lower() == "male":
        bmr = 10 * data.weight_kg + 6.25 * data.height_cm - 5 * data.age + 5
    else:
        bmr = 10 * data.weight_kg + 6.25 * data.height_cm - 5 * data.age - 161
    multipliers = {"sedentary": 1.2, "light": 1.375, "moderate": 1.55, "active": 1.725, "very_active": 1.9}
    tdee = bmr * multipliers.get(data.activity_level, 1.55)
    return {
        "bmr": round(bmr, 1),
        "tdee": round(tdee, 1),
        "weight_loss": round(tdee - 500, 1),
        "weight_gain": round(tdee + 500, 1),
    }

@api_router.get("/calorie/food-items")
async def get_food_items():
    return [
        {"name": "Rice (cooked)", "calories": 130, "protein": 2.7, "carbs": 28, "fat": 0.3, "category": "Grains", "serving": "100g"},
        {"name": "Roti/Chapati", "calories": 104, "protein": 3.1, "carbs": 18.3, "fat": 2.6, "category": "Grains", "serving": "1 piece"},
        {"name": "Dal (Toor)", "calories": 120, "protein": 7.5, "carbs": 18, "fat": 1.5, "category": "Lentils", "serving": "1 cup"},
        {"name": "Chicken Breast", "calories": 165, "protein": 31, "carbs": 0, "fat": 3.6, "category": "Protein", "serving": "100g"},
        {"name": "Paneer", "calories": 265, "protein": 18.3, "carbs": 1.2, "fat": 20.8, "category": "Dairy", "serving": "100g"},
        {"name": "Egg (boiled)", "calories": 78, "protein": 6.3, "carbs": 0.6, "fat": 5.3, "category": "Protein", "serving": "1 large"},
        {"name": "Banana", "calories": 89, "protein": 1.1, "carbs": 22.8, "fat": 0.3, "category": "Fruits", "serving": "1 medium"},
        {"name": "Apple", "calories": 52, "protein": 0.3, "carbs": 13.8, "fat": 0.2, "category": "Fruits", "serving": "1 medium"},
        {"name": "Milk (full cream)", "calories": 61, "protein": 3.2, "carbs": 4.8, "fat": 3.3, "category": "Dairy", "serving": "100ml"},
        {"name": "Curd/Yogurt", "calories": 60, "protein": 3.5, "carbs": 4.7, "fat": 3.3, "category": "Dairy", "serving": "100g"},
        {"name": "Oats", "calories": 389, "protein": 16.9, "carbs": 66.3, "fat": 6.9, "category": "Grains", "serving": "100g"},
        {"name": "Whey Protein", "calories": 120, "protein": 24, "carbs": 3, "fat": 1.5, "category": "Supplement", "serving": "1 scoop"},
        {"name": "Almonds", "calories": 576, "protein": 21.2, "carbs": 21.7, "fat": 49.4, "category": "Nuts", "serving": "100g"},
        {"name": "Sweet Potato", "calories": 86, "protein": 1.6, "carbs": 20.1, "fat": 0.1, "category": "Vegetables", "serving": "100g"},
        {"name": "Broccoli", "calories": 34, "protein": 2.8, "carbs": 6.6, "fat": 0.4, "category": "Vegetables", "serving": "100g"},
        {"name": "Salmon/Fish", "calories": 208, "protein": 20, "carbs": 0, "fat": 13, "category": "Protein", "serving": "100g"},
        {"name": "Peanut Butter", "calories": 588, "protein": 25, "carbs": 20, "fat": 50, "category": "Nuts", "serving": "100g"},
        {"name": "Idli", "calories": 39, "protein": 2, "carbs": 8, "fat": 0.1, "category": "Grains", "serving": "1 piece"},
        {"name": "Dosa", "calories": 168, "protein": 3.9, "carbs": 25, "fat": 5.2, "category": "Grains", "serving": "1 piece"},
        {"name": "Samosa", "calories": 262, "protein": 3.5, "carbs": 24.4, "fat": 17.1, "category": "Snacks", "serving": "1 piece"},
    ]

@api_router.get("/calorie/logs")
async def get_calorie_logs():
    items = await db.calorie_logs.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return items

@api_router.post("/calorie/logs")
async def create_calorie_log(data: CalorieLogCreate):
    obj = CalorieLog(**data.model_dump())
    doc = obj.model_dump()
    await db.calorie_logs.insert_one(doc)
    doc.pop("_id", None)
    return doc

@api_router.delete("/calorie/logs/{log_id}")
async def delete_calorie_log(log_id: str):
    result = await db.calorie_logs.delete_one({"id": log_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Log not found")
    return {"message": "Log deleted"}

# ── Reports ──

@api_router.get("/reports/financial")
async def get_financial_report():
    payments = await db.payments.find({}, {"_id": 0}).to_list(10000)
    total = sum(p.get("amount", 0) for p in payments if p.get("status") == "paid")
    by_method = {}
    by_plan = {}
    for p in payments:
        if p.get("status") == "paid":
            m = p.get("payment_method", "unknown")
            by_method[m] = by_method.get(m, 0) + p.get("amount", 0)
            pl = p.get("plan_name", "unknown")
            by_plan[pl] = by_plan.get(pl, 0) + p.get("amount", 0)
    return {
        "total_revenue": total,
        "total_transactions": len(payments),
        "by_method": [{"name": k, "amount": round(v, 2)} for k, v in by_method.items()],
        "by_plan": [{"name": k, "amount": round(v, 2)} for k, v in by_plan.items()],
    }

@api_router.get("/reports/attendance")
async def get_attendance_report():
    records = await db.attendance.find({}, {"_id": 0}).to_list(10000)
    by_date = {}
    for r in records:
        d = r.get("date", "unknown")
        by_date[d] = by_date.get(d, 0) + 1
    sorted_dates = sorted(by_date.items(), key=lambda x: x[0], reverse=True)[:30]
    return {
        "total_records": len(records),
        "daily_attendance": [{"date": d, "count": c} for d, c in sorted_dates],
    }

@api_router.get("/reports/members")
async def get_members_report():
    total = await db.members.count_documents({})
    active = await db.members.count_documents({"membership_status": "active"})
    expired = await db.members.count_documents({"membership_status": "expired"})
    frozen = await db.members.count_documents({"membership_status": "frozen"})
    by_gender = {}
    members = await db.members.find({}, {"_id": 0, "gender": 1, "membership_plan": 1}).to_list(10000)
    for m in members:
        g = m.get("gender", "Unknown")
        by_gender[g] = by_gender.get(g, 0) + 1
    by_plan = {}
    for m in members:
        p = m.get("membership_plan", "None")
        if p:
            by_plan[p] = by_plan.get(p, 0) + 1
    return {
        "total": total, "active": active, "expired": expired, "frozen": frozen,
        "by_gender": [{"name": k, "value": v} for k, v in by_gender.items()],
        "by_plan": [{"name": k, "value": v} for k, v in by_plan.items()],
    }

# ── Feedback ──

@api_router.post("/feedback")
async def submit_feedback(data: FeedbackCreate):
    obj = Feedback(**data.model_dump())
    doc = obj.model_dump()
    await db.feedback.insert_one(doc)
    doc.pop("_id", None)
    await db.notifications.insert_one(Notification(title="New Feedback", message=f"From {data.member_name}: {data.message[:50]}...", type="feedback").model_dump())
    return doc

@api_router.get("/feedback")
async def get_all_feedback(authorization: str = Header(None)):
    await get_current_admin(authorization)
    items = await db.feedback.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return items

@api_router.put("/feedback/{feedback_id}")
async def update_feedback(feedback_id: str, status: str = "", admin_reply: str = "", authorization: str = Header(None)):
    await get_current_admin(authorization)
    update = {}
    if status:
        update["status"] = status
    if admin_reply:
        update["admin_reply"] = admin_reply
    if not update:
        raise HTTPException(status_code=400, detail="Nothing to update")
    result = await db.feedback.find_one_and_update(
        {"id": feedback_id}, {"$set": update}, return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Feedback not found")
    result.pop("_id", None)
    return result

@api_router.delete("/feedback/{feedback_id}")
async def delete_feedback(feedback_id: str, authorization: str = Header(None)):
    await get_current_admin(authorization)
    result = await db.feedback.delete_one({"id": feedback_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Feedback not found")
    return {"message": "Feedback deleted"}

# ── Notifications ──

@api_router.get("/notifications")
async def get_notifications(authorization: str = Header(None)):
    await get_current_admin(authorization)
    items = await db.notifications.find({}, {"_id": 0}).sort("created_at", -1).to_list(50)
    return items

@api_router.get("/notifications/unread-count")
async def get_unread_count(authorization: str = Header(None)):
    await get_current_admin(authorization)
    count = await db.notifications.count_documents({"read": False})
    return {"count": count}

@api_router.post("/notifications/mark-read")
async def mark_notifications_read(authorization: str = Header(None)):
    await get_current_admin(authorization)
    await db.notifications.update_many({"read": False}, {"$set": {"read": True}})
    return {"message": "All marked as read"}

@api_router.delete("/notifications/{notif_id}")
async def delete_notification(notif_id: str, authorization: str = Header(None)):
    await get_current_admin(authorization)
    await db.notifications.delete_one({"id": notif_id})
    return {"message": "Notification deleted"}

# ── Photo Food Analysis ──

@api_router.post("/calorie/analyze-photo")
async def analyze_food_photo(data: PhotoAnalyzeRequest, authorization: str = Header(None)):
    await get_current_admin(authorization)
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage, ImageContent
        llm_key = os.environ.get("EMERGENT_LLM_KEY")
        if not llm_key:
            raise HTTPException(status_code=500, detail="LLM key not configured")
        chat = LlmChat(
            api_key=llm_key,
            session_id=str(uuid.uuid4()),
            system_message="You are a nutrition expert. Analyze the food image and estimate calories. Always respond with valid JSON only, no markdown. Format: {\"items\": [{\"name\": \"food name\", \"calories\": number, \"protein\": number, \"carbs\": number, \"fat\": number, \"serving\": \"description\"}], \"total_calories\": number}"
        ).with_model("openai", "gpt-4o")
        image_content = ImageContent(image_base64=data.image_base64)
        user_message = UserMessage(
            text="Identify all food items in this image. For each item, estimate calories, protein(g), carbs(g), fat(g), serving size. Return valid JSON only.",
            file_contents=[image_content]
        )
        response = await chat.send_message(user_message)
        import json
        try:
            cleaned = response.strip()
            if cleaned.startswith("```"):
                cleaned = cleaned.split("\n", 1)[1].rsplit("```", 1)[0].strip()
            parsed = json.loads(cleaned)
            return parsed
        except json.JSONDecodeError:
            return {"items": [], "total_calories": 0, "raw_response": response}
    except ImportError:
        raise HTTPException(status_code=500, detail="AI analysis library not available")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

# ── QR Code Generator ──

@api_router.get("/qr-registry")
async def get_qr_registry(authorization: str = Header(None)):
    await get_current_admin(authorization)
    items = await db.qr_registry.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return items

@api_router.post("/qr-registry")
async def create_qr_entry(data: QREntryCreate, authorization: str = Header(None)):
    await get_current_admin(authorization)
    obj = QREntry(**data.model_dump())
    doc = obj.model_dump()
    await db.qr_registry.insert_one(doc)
    doc.pop("_id", None)
    return doc

@api_router.post("/qr-registry/bulk")
async def bulk_create_qr(data: BulkQRRequest, authorization: str = Header(None)):
    await get_current_admin(authorization)
    names = [n.strip() for n in data.names.split("\n") if n.strip()]
    created = []
    for name in names:
        obj = QREntry(name=name, entry_type=data.entry_type)
        doc = obj.model_dump()
        await db.qr_registry.insert_one(doc)
        doc.pop("_id", None)
        created.append(doc)
    return {"created": len(created), "entries": created}

@api_router.put("/qr-registry/{entry_id}")
async def update_qr_entry(entry_id: str, data: QREntryCreate, authorization: str = Header(None)):
    await get_current_admin(authorization)
    result = await db.qr_registry.find_one_and_update(
        {"id": entry_id}, {"$set": data.model_dump()}, return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="QR entry not found")
    result.pop("_id", None)
    return result

@api_router.delete("/qr-registry/{entry_id}")
async def delete_qr_entry(entry_id: str, authorization: str = Header(None)):
    await get_current_admin(authorization)
    result = await db.qr_registry.delete_one({"id": entry_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="QR entry not found")
    return {"message": "QR entry deleted"}

# ── Feedback Reporting ──

@api_router.get("/reports/feedback")
async def get_feedback_report(authorization: str = Header(None)):
    await get_current_admin(authorization)
    feedback = await db.feedback.find({}, {"_id": 0}).to_list(10000)
    total = len(feedback)
    avg_rating = round(sum(f.get("rating", 0) for f in feedback) / total, 1) if total else 0
    by_category = {}
    by_status = {}
    by_rating = {1: 0, 2: 0, 3: 0, 4: 0, 5: 0}
    for f in feedback:
        cat = f.get("category", "general")
        by_category[cat] = by_category.get(cat, 0) + 1
        st = f.get("status", "new")
        by_status[st] = by_status.get(st, 0) + 1
        r = f.get("rating", 5)
        by_rating[r] = by_rating.get(r, 0) + 1
    return {
        "total": total,
        "avg_rating": avg_rating,
        "by_category": [{"name": k, "count": v} for k, v in by_category.items()],
        "by_status": [{"name": k, "count": v} for k, v in by_status.items()],
        "by_rating": [{"rating": k, "count": v} for k, v in by_rating.items()],
    }

# ── Public Portal Endpoints ──

@api_router.get("/public/workouts")
async def get_public_workouts():
    items = await db.workouts.find({}, {"_id": 0}).to_list(100)
    return items

@api_router.get("/public/classes")
async def get_public_classes():
    items = await db.classes.find({}, {"_id": 0}).to_list(100)
    return items

@api_router.get("/public/plans")
async def get_public_plans():
    items = await db.plans.find({}, {"_id": 0}).to_list(100)
    return items

@api_router.get("/public/gym-info")
async def get_public_gym_info():
    total_members = await db.members.count_documents({})
    total_trainers = await db.trainers.count_documents({})
    total_classes = await db.classes.count_documents({})
    total_workouts = await db.workouts.count_documents({})
    return {
        "total_members": total_members,
        "total_trainers": total_trainers,
        "total_classes": total_classes,
        "total_workouts": total_workouts,
    }

# ── Public Food Scanner (no auth) ──

@api_router.post("/public/analyze-food")
async def public_analyze_food(data: PhotoAnalyzeRequest):
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage, ImageContent
        llm_key = os.environ.get("EMERGENT_LLM_KEY")
        if not llm_key:
            raise HTTPException(status_code=500, detail="AI service not configured")
        chat = LlmChat(
            api_key=llm_key,
            session_id=str(uuid.uuid4()),
            system_message="You are a nutrition expert. Analyze the food image and estimate calories. Always respond with valid JSON only, no markdown. Format: {\"items\": [{\"name\": \"food name\", \"calories\": number, \"protein\": number, \"carbs\": number, \"fat\": number, \"serving\": \"description\"}], \"total_calories\": number}"
        ).with_model("openai", "gpt-4o")
        image_content = ImageContent(image_base64=data.image_base64)
        user_message = UserMessage(
            text="Identify all food items in this image. For each item, estimate calories, protein(g), carbs(g), fat(g), serving size. Return valid JSON only.",
            file_contents=[image_content]
        )
        response = await chat.send_message(user_message)
        import json
        try:
            cleaned = response.strip()
            if cleaned.startswith("```"):
                cleaned = cleaned.split("\n", 1)[1].rsplit("```", 1)[0].strip()
            return json.loads(cleaned)
        except json.JSONDecodeError:
            return {"items": [], "total_calories": 0, "raw_response": response}
    except ImportError:
        raise HTTPException(status_code=500, detail="AI analysis library not available")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

# ── Public QR Generator (no auth) ──

class PublicQRRequest(BaseModel):
    name: str

# ── Member Self-Service Portal ──

class MemberLoginRequest(BaseModel):
    email: str

class WorkoutLogCreate(BaseModel):
    member_id: str
    workout_id: str
    workout_name: str
    completed_exercises: str = ""
    duration_min: int = 0
    notes: str = ""

class WorkoutLog(WorkoutLogCreate):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    completed_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

@api_router.post("/member/login")
async def member_login(data: MemberLoginRequest):
    """Member self-service login using email"""
    member = await db.members.find_one({"email": data.email.lower().strip()}, {"_id": 0})
    if not member:
        raise HTTPException(status_code=404, detail="No member found with this email address")
    token = jwt.encode(
        {"member_id": member["id"], "email": member["email"], "role": "member", "exp": datetime.now(timezone.utc).timestamp() + 86400 * 7},
        JWT_SECRET, algorithm="HS256"
    )
    return {"token": token, "member": member}

async def get_current_member(authorization: str = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    token = authorization.split(" ")[1]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        if payload.get("role") != "member":
            raise HTTPException(status_code=401, detail="Invalid member token")
        return payload
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

@api_router.get("/member/profile")
async def get_member_profile(authorization: str = Header(None)):
    """Get logged-in member's profile"""
    auth = await get_current_member(authorization)
    member = await db.members.find_one({"id": auth["member_id"]}, {"_id": 0})
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")
    return member

@api_router.get("/member/attendance")
async def get_member_attendance_history(authorization: str = Header(None)):
    """Get logged-in member's attendance history"""
    auth = await get_current_member(authorization)
    records = await db.attendance.find(
        {"member_id": auth["member_id"]}, {"_id": 0}
    ).sort("check_in", -1).to_list(100)
    
    # Calculate stats
    total_visits = len(records)
    current_month = datetime.now(timezone.utc).strftime("%Y-%m")
    this_month_visits = len([r for r in records if r.get("date", "").startswith(current_month)])
    
    # Streak calculation
    dates = sorted(set(r.get("date") for r in records if r.get("date")), reverse=True)
    streak = 0
    today = datetime.now(timezone.utc).date()
    for i, date_str in enumerate(dates):
        try:
            d = datetime.strptime(date_str, "%Y-%m-%d").date()
            expected = today - __import__('datetime').timedelta(days=i)
            if d == expected:
                streak += 1
            else:
                break
        except:
            break
    
    return {
        "records": records,
        "stats": {
            "total_visits": total_visits,
            "this_month_visits": this_month_visits,
            "current_streak": streak
        }
    }

@api_router.get("/member/workout-logs")
async def get_member_workout_logs(authorization: str = Header(None)):
    """Get logged-in member's workout logs"""
    auth = await get_current_member(authorization)
    logs = await db.workout_logs.find(
        {"member_id": auth["member_id"]}, {"_id": 0}
    ).sort("completed_at", -1).to_list(100)
    return logs

@api_router.post("/member/workout-logs")
async def create_member_workout_log(data: WorkoutLogCreate, authorization: str = Header(None)):
    """Log a completed workout for the member"""
    auth = await get_current_member(authorization)
    if data.member_id != auth["member_id"]:
        raise HTTPException(status_code=403, detail="Cannot log workout for another member")
    obj = WorkoutLog(**data.model_dump())
    doc = obj.model_dump()
    await db.workout_logs.insert_one(doc)
    doc.pop("_id", None)
    return doc

@api_router.get("/member/stats")
async def get_member_stats(authorization: str = Header(None)):
    """Get comprehensive stats for the logged-in member"""
    auth = await get_current_member(authorization)
    member_id = auth["member_id"]
    
    # Attendance stats
    attendance = await db.attendance.find({"member_id": member_id}, {"_id": 0}).to_list(1000)
    total_visits = len(attendance)
    
    # Workout logs
    workout_logs = await db.workout_logs.find({"member_id": member_id}, {"_id": 0}).to_list(1000)
    total_workouts = len(workout_logs)
    total_workout_minutes = sum(w.get("duration_min", 0) for w in workout_logs)
    
    # This month stats
    current_month = datetime.now(timezone.utc).strftime("%Y-%m")
    this_month_visits = len([r for r in attendance if r.get("date", "").startswith(current_month)])
    this_month_workouts = len([w for w in workout_logs if w.get("completed_at", "").startswith(current_month)])
    
    # Weekly activity (last 7 days)
    today = datetime.now(timezone.utc).date()
    weekly_activity = []
    for i in range(7):
        d = today - __import__('datetime').timedelta(days=6-i)
        date_str = d.strftime("%Y-%m-%d")
        visits = len([r for r in attendance if r.get("date") == date_str])
        workouts = len([w for w in workout_logs if w.get("completed_at", "").startswith(date_str)])
        weekly_activity.append({"date": date_str, "day": d.strftime("%a"), "visits": visits, "workouts": workouts})
    
    return {
        "total_visits": total_visits,
        "total_workouts": total_workouts,
        "total_workout_minutes": total_workout_minutes,
        "this_month_visits": this_month_visits,
        "this_month_workouts": this_month_workouts,
        "weekly_activity": weekly_activity
    }

@api_router.post("/public/generate-qr")
async def public_generate_qr(data: PublicQRRequest):
    qr_id = str(uuid.uuid4())[:8].upper()
    qr_data = f"IRONFORGE-MEMBER-{qr_id}"
    entry = {
        "id": str(uuid.uuid4()),
        "name": data.name,
        "qr_code": qr_data,
        "qr_id": qr_id,
        "entry_type": "member",
        "status": "active",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.qr_registry.insert_one(entry)
    entry.pop("_id", None)
    return entry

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

    # Plan distribution (aggregation to avoid N+1 queries)
    plans = await db.plans.find({}, {"_id": 0}).to_list(100)
    plan_names = [p["name"] for p in plans]
    agg_result = await db.members.aggregate([
        {"$match": {"membership_plan": {"$in": plan_names}}},
        {"$group": {"_id": "$membership_plan", "count": {"$sum": 1}}}
    ]).to_list(100)
    count_map = {r["_id"]: r["count"] for r in agg_result}
    plan_counts = [{"name": pname, "count": count_map.get(pname, 0)} for pname in plan_names]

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
        {"id": str(uuid.uuid4()), "name": "Marcus Steel", "email": "marcus@ironforge.com", "phone": "555-0101", "specialization": "Strength Training", "experience_years": 8, "salary": 4500, "status": "active", "bio": "NSCA certified strength coach", "qr_code": "TR001MST", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Sarah Chen", "email": "sarah@ironforge.com", "phone": "555-0102", "specialization": "HIIT & Cardio", "experience_years": 5, "salary": 4000, "status": "active", "bio": "ACE certified group fitness instructor", "qr_code": "TR002SCH", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Jake Morrison", "email": "jake@ironforge.com", "phone": "555-0103", "specialization": "CrossFit", "experience_years": 6, "salary": 4200, "status": "active", "bio": "CrossFit Level 3 trainer", "qr_code": "TR003JMO", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Lisa Park", "email": "lisa@ironforge.com", "phone": "555-0104", "specialization": "Yoga & Flexibility", "experience_years": 10, "salary": 3800, "status": "active", "bio": "RYT-500 yoga teacher", "qr_code": "TR004LPA", "created_at": datetime.now(timezone.utc).isoformat()},
    ]
    await db.trainers.insert_many(trainers_data)

    members_data = [
        {"id": str(uuid.uuid4()), "name": "Alex Johnson", "email": "alex@email.com", "phone": "555-1001", "gender": "Male", "join_date": "2025-01-15", "membership_plan": "Elite Annual", "membership_status": "active", "emergency_contact": "555-9001", "notes": "", "height_cm": 180, "weight_kg": 82, "blood_group": "O+", "medical_conditions": "", "fitness_goal": "Muscle gain", "qr_code": "IRONFORGE-MEMBER-AJ001MEM", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Emily Davis", "email": "emily@email.com", "phone": "555-1002", "gender": "Female", "join_date": "2025-02-01", "membership_plan": "Pro Quarterly", "membership_status": "active", "emergency_contact": "555-9002", "notes": "", "height_cm": 165, "weight_kg": 58, "blood_group": "A+", "medical_conditions": "", "fitness_goal": "Weight loss", "qr_code": "IRONFORGE-MEMBER-ED002MEM", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Ryan Cooper", "email": "ryan@email.com", "phone": "555-1003", "gender": "Male", "join_date": "2024-11-10", "membership_plan": "Basic Monthly", "membership_status": "expired", "emergency_contact": "555-9003", "notes": "Interested in renewal", "height_cm": 175, "weight_kg": 90, "blood_group": "B+", "medical_conditions": "", "fitness_goal": "General fitness", "qr_code": "IRONFORGE-MEMBER-RC003MEM", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Mia Thompson", "email": "mia@email.com", "phone": "555-1004", "gender": "Female", "join_date": "2025-03-20", "membership_plan": "Elite Annual", "membership_status": "active", "emergency_contact": "555-9004", "notes": "", "height_cm": 170, "weight_kg": 62, "blood_group": "AB+", "medical_conditions": "", "fitness_goal": "Flexibility", "qr_code": "IRONFORGE-MEMBER-MT004MEM", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Chris Walker", "email": "chris@email.com", "phone": "555-1005", "gender": "Male", "join_date": "2025-01-05", "membership_plan": "Pro Quarterly", "membership_status": "active", "emergency_contact": "555-9005", "notes": "", "height_cm": 185, "weight_kg": 88, "blood_group": "O-", "medical_conditions": "", "fitness_goal": "Strength", "qr_code": "IRONFORGE-MEMBER-CW005MEM", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Sofia Martinez", "email": "sofia@email.com", "phone": "555-1006", "gender": "Female", "join_date": "2024-09-01", "membership_plan": "Basic Monthly", "membership_status": "frozen", "emergency_contact": "555-9006", "notes": "On medical leave", "height_cm": 160, "weight_kg": 55, "blood_group": "A-", "medical_conditions": "Knee injury", "fitness_goal": "Recovery", "qr_code": "IRONFORGE-MEMBER-SM006MEM", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Daniel Kim", "email": "daniel@email.com", "phone": "555-1007", "gender": "Male", "join_date": "2025-04-01", "membership_plan": "Elite Annual", "membership_status": "active", "emergency_contact": "555-9007", "notes": "", "height_cm": 178, "weight_kg": 75, "blood_group": "B-", "medical_conditions": "", "fitness_goal": "Endurance", "qr_code": "IRONFORGE-MEMBER-DK007MEM", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Olivia Brown", "email": "olivia@email.com", "phone": "555-1008", "gender": "Female", "join_date": "2025-02-14", "membership_plan": "Pro Quarterly", "membership_status": "active", "emergency_contact": "555-9008", "notes": "", "height_cm": 168, "weight_kg": 60, "blood_group": "O+", "medical_conditions": "", "fitness_goal": "Toning", "qr_code": "IRONFORGE-MEMBER-OB008MEM", "created_at": datetime.now(timezone.utc).isoformat()},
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

    workouts_data = [
        {"id": str(uuid.uuid4()), "name": "Full Body Blast", "trainer_name": "Marcus Steel", "exercises": "Squats, Bench Press, Deadlifts, Pull-ups, Shoulder Press", "duration_min": 60, "difficulty": "advanced", "description": "Complete full body strength workout", "assigned_members": "Alex Johnson, Chris Walker", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Cardio Burn", "trainer_name": "Sarah Chen", "exercises": "Treadmill, Jump Rope, Burpees, Mountain Climbers, Box Jumps", "duration_min": 45, "difficulty": "intermediate", "description": "High intensity cardio session", "assigned_members": "Emily Davis, Mia Thompson", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Yoga Recovery", "trainer_name": "Lisa Park", "exercises": "Sun Salutation, Warrior Poses, Downward Dog, Child Pose, Savasana", "duration_min": 50, "difficulty": "beginner", "description": "Relaxing yoga for recovery", "assigned_members": "Sofia Martinez, Olivia Brown", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "CrossFit Grind", "trainer_name": "Jake Morrison", "exercises": "Thrusters, Wall Balls, Rope Climbs, Kettlebell Swings, Double Unders", "duration_min": 40, "difficulty": "advanced", "description": "Intense CrossFit WOD", "assigned_members": "Daniel Kim, Ryan Cooper", "created_at": datetime.now(timezone.utc).isoformat()},
    ]
    await db.workouts.insert_many(workouts_data)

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
