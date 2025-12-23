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

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class Note(BaseModel):
    pitch: str
    frequency: float
    duration: float

class Obstacle(BaseModel):
    type: str  # 'platform' or 'gate'
    x: float
    y: float
    width: float
    height: float
    required_note: str
    required_frequency: float

class Level(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    level_number: int
    difficulty: str
    obstacles: List[Obstacle]
    target_notes: List[Note]
    passing_score: int
    description: str

class LevelCreate(BaseModel):
    level_number: int
    difficulty: str
    obstacles: List[Obstacle]
    target_notes: List[Note]
    passing_score: int
    description: str

class Progress(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    level_number: int
    score: int
    completed: bool
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProgressCreate(BaseModel):
    user_id: str
    level_number: int
    score: int
    completed: bool

class LeaderboardEntry(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    user_id: str
    total_score: int
    levels_completed: int


# Level endpoints
@api_router.get("/")
async def root():
    return {"message": "Vocal Training Game API"}

@api_router.get("/levels", response_model=List[Level])
async def get_all_levels():
    """Get all available levels"""
    levels = await db.levels.find({}, {"_id": 0}).to_list(1000)
    return levels

@api_router.get("/levels/{level_number}", response_model=Level)
async def get_level(level_number: int):
    """Get a specific level by number"""
    level = await db.levels.find_one({"level_number": level_number}, {"_id": 0})
    if not level:
        raise HTTPException(status_code=404, detail="Level not found")
    return level

@api_router.post("/levels", response_model=Level)
async def create_level(level_input: LevelCreate):
    """Create a new level"""
    level_dict = level_input.model_dump()
    level_obj = Level(**level_dict)
    
    doc = level_obj.model_dump()
    await db.levels.insert_one(doc)
    return level_obj

# Progress endpoints
@api_router.post("/progress", response_model=Progress)
async def save_progress(progress_input: ProgressCreate):
    """Save player progress"""
    progress_dict = progress_input.model_dump()
    progress_obj = Progress(**progress_dict)
    
    doc = progress_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    await db.progress.insert_one(doc)
    return progress_obj

@api_router.get("/progress/{user_id}", response_model=List[Progress])
async def get_user_progress(user_id: str):
    """Get progress for a specific user"""
    progress_list = await db.progress.find({"user_id": user_id}, {"_id": 0}).sort("timestamp", -1).to_list(1000)
    
    for progress in progress_list:
        if isinstance(progress.get('timestamp'), str):
            progress['timestamp'] = datetime.fromisoformat(progress['timestamp'])
    
    return progress_list

@api_router.get("/leaderboard", response_model=List[LeaderboardEntry])
async def get_leaderboard():
    """Get top players leaderboard"""
    pipeline = [
        {
            "$group": {
                "_id": "$user_id",
                "total_score": {"$sum": "$score"},
                "levels_completed": {"$sum": {"$cond": ["$completed", 1, 0]}}
            }
        },
        {
            "$project": {
                "_id": 0,
                "user_id": "$_id",
                "total_score": 1,
                "levels_completed": 1
            }
        },
        {"$sort": {"total_score": -1}},
        {"$limit": 10}
    ]
    
    leaderboard = await db.progress.aggregate(pipeline).to_list(10)
    return leaderboard

# Initialize default levels
@api_router.post("/init-levels")
async def initialize_levels():
    """Initialize default game levels"""
    # Check if levels already exist
    existing_count = await db.levels.count_documents({})
    if existing_count > 0:
        return {"message": "Levels already initialized", "count": existing_count}
    
    # Define default levels with progressive difficulty
    default_levels = [
        {
            "level_number": 1,
            "difficulty": "Easy",
            "description": "Warm up with simple notes",
            "passing_score": 100,
            "target_notes": [
                {"pitch": "C4", "frequency": 261.63, "duration": 1.0},
                {"pitch": "E4", "frequency": 329.63, "duration": 1.0},
                {"pitch": "G4", "frequency": 392.00, "duration": 1.0}
            ],
            "obstacles": [
                {"type": "platform", "x": 100, "y": 400, "width": 80, "height": 20, "required_note": "C4", "required_frequency": 261.63},
                {"type": "gate", "x": 250, "y": 300, "width": 60, "height": 100, "required_note": "E4", "required_frequency": 329.63},
                {"type": "platform", "x": 400, "y": 200, "width": 80, "height": 20, "required_note": "G4", "required_frequency": 392.00}
            ]
        },
        {
            "level_number": 2,
            "difficulty": "Medium",
            "description": "Higher notes and faster pace",
            "passing_score": 150,
            "target_notes": [
                {"pitch": "D4", "frequency": 293.66, "duration": 0.8},
                {"pitch": "F4", "frequency": 349.23, "duration": 0.8},
                {"pitch": "A4", "frequency": 440.00, "duration": 0.8},
                {"pitch": "C5", "frequency": 523.25, "duration": 0.8}
            ],
            "obstacles": [
                {"type": "gate", "x": 80, "y": 350, "width": 50, "height": 120, "required_note": "D4", "required_frequency": 293.66},
                {"type": "platform", "x": 200, "y": 350, "width": 70, "height": 20, "required_note": "F4", "required_frequency": 349.23},
                {"type": "gate", "x": 320, "y": 250, "width": 50, "height": 120, "required_note": "A4", "required_frequency": 440.00},
                {"type": "platform", "x": 450, "y": 150, "width": 70, "height": 20, "required_note": "C5", "required_frequency": 523.25}
            ]
        },
        {
            "level_number": 3,
            "difficulty": "Hard",
            "description": "Challenging high notes",
            "passing_score": 200,
            "target_notes": [
                {"pitch": "E4", "frequency": 329.63, "duration": 0.6},
                {"pitch": "G4", "frequency": 392.00, "duration": 0.6},
                {"pitch": "B4", "frequency": 493.88, "duration": 0.6},
                {"pitch": "D5", "frequency": 587.33, "duration": 0.6},
                {"pitch": "F5", "frequency": 698.46, "duration": 0.6}
            ],
            "obstacles": [
                {"type": "platform", "x": 50, "y": 450, "width": 60, "height": 15, "required_note": "E4", "required_frequency": 329.63},
                {"type": "gate", "x": 150, "y": 350, "width": 45, "height": 100, "required_note": "G4", "required_frequency": 392.00},
                {"type": "platform", "x": 240, "y": 300, "width": 60, "height": 15, "required_note": "B4", "required_frequency": 493.88},
                {"type": "gate", "x": 340, "y": 200, "width": 45, "height": 100, "required_note": "D5", "required_frequency": 587.33},
                {"type": "platform", "x": 450, "y": 100, "width": 60, "height": 15, "required_note": "F5", "required_frequency": 698.46}
            ]
        }
    ]
    
    # Insert levels
    for level_data in default_levels:
        level_obj = Level(**level_data)
        doc = level_obj.model_dump()
        await db.levels.insert_one(doc)
    
    return {"message": "Levels initialized successfully", "count": len(default_levels)}


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()