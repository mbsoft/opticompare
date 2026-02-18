from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Any, Dict
import uuid
from datetime import datetime, timezone
import httpx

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

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

class OptimizationRequest(BaseModel):
    request_id: str
    api_key: str

class OptimizationMetrics(BaseModel):
    total_distance: float = 0
    total_duration: float = 0
    total_vehicles: int = 0
    total_cost: float = 0
    total_load: float = 0
    total_capacity: float = 0
    utilization_percent: float = 0
    cost_per_kg: float = 0
    unassigned_jobs: int = 0
    routes: List[Dict[str, Any]] = []
    raw_result: Optional[Dict[str, Any]] = None

# Routes
@api_router.get("/")
async def root():
    return {"message": "OptiCompare API - NextBillion.ai Optimization Comparison Tool"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    return status_checks

@api_router.get("/optimization/result")
async def get_optimization_result(
    request_id: str = Query(..., description="NextBillion.ai request ID"),
    api_key: str = Query(..., description="NextBillion.ai API key")
):
    """
    Fetch optimization result from NextBillion.ai API and parse metrics
    """
    try:
        url = f"https://api.nextbillion.io/optimization/v2/result?id={request_id}&key={api_key}"
        
        async with httpx.AsyncClient(timeout=30.0) as http_client:
            response = await http_client.get(url)
            
            if response.status_code != 200:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"NextBillion.ai API error: {response.text}"
                )
            
            data = response.json()
            
            # Check for API errors
            if data.get("status") == "Error" or "error" in data:
                error_msg = data.get("message", data.get("error", "Unknown error from API"))
                raise HTTPException(status_code=400, detail=error_msg)
            
            # Parse the result
            result = data.get("result", data)
            
            # Extract metrics
            metrics = parse_optimization_metrics(result)
            metrics["raw_result"] = data
            
            return metrics
            
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="Request to NextBillion.ai API timed out")
    except httpx.RequestError as e:
        raise HTTPException(status_code=502, detail=f"Failed to connect to NextBillion.ai API: {str(e)}")
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching optimization result: {e}")
        raise HTTPException(status_code=500, detail=str(e))

def parse_optimization_metrics(result: Dict[str, Any]) -> Dict[str, Any]:
    """
    Parse optimization result and extract key metrics
    """
    metrics = {
        "total_distance": 0,
        "total_duration": 0,
        "total_vehicles": 0,
        "total_cost": 0,
        "total_load": 0,
        "total_capacity": 0,
        "utilization_percent": 0,
        "cost_per_kg": 0,
        "unassigned_jobs": 0,
        "routes": []
    }
    
    # Handle different response structures
    routes = result.get("routes", [])
    summary = result.get("summary", {})
    unassigned = result.get("unassigned", [])
    
    # If summary exists, use it
    if summary:
        metrics["total_distance"] = summary.get("distance", summary.get("total_distance", 0))
        metrics["total_duration"] = summary.get("duration", summary.get("total_duration", 0))
        metrics["total_vehicles"] = summary.get("routes", summary.get("total_routes", len(routes)))
        metrics["total_cost"] = summary.get("cost", summary.get("total_cost", 0))
        metrics["unassigned_jobs"] = summary.get("unassigned", len(unassigned))
    
    # Process routes
    for idx, route in enumerate(routes):
        route_cost = route.get("cost", 0)
        
        # Extract load/amount from route - can be array or single value
        route_load = 0
        route_capacity = 0
        
        # Try to get load from route directly
        if "amount" in route:
            amount = route.get("amount", [])
            route_load = sum(amount) if isinstance(amount, list) else amount
        elif "load" in route:
            load = route.get("load", [])
            route_load = sum(load) if isinstance(load, list) else load
        
        # Try to get capacity from vehicle info in route
        vehicle_info = route.get("vehicle_data", route.get("vehicle_info", {}))
        if isinstance(vehicle_info, dict):
            capacity = vehicle_info.get("capacity", vehicle_info.get("amount", []))
            route_capacity = sum(capacity) if isinstance(capacity, list) else capacity
        
        # Also check steps/activities for load information
        steps = route.get("steps", route.get("activities", []))
        for step in steps:
            if isinstance(step, dict):
                # Get load from step
                step_load = step.get("load", step.get("amount", []))
                if isinstance(step_load, list) and step_load:
                    # Take max load seen during route as approximate usage
                    step_load_sum = sum(step_load)
                    if step_load_sum > route_load:
                        route_load = step_load_sum
        
        route_metrics = {
            "vehicle_id": route.get("vehicle", route.get("vehicle_id", f"Vehicle {idx + 1}")),
            "distance": route.get("distance", 0),
            "duration": route.get("duration", 0),
            "cost": route_cost,
            "load": route_load,
            "capacity": route_capacity,
            "stops": len(steps),
            "geometry": route.get("geometry", None),
            "steps": steps
        }
        
        # If summary doesn't exist, calculate from routes
        if not summary:
            metrics["total_distance"] += route_metrics["distance"]
            metrics["total_duration"] += route_metrics["duration"]
            metrics["total_cost"] += route_cost
        
        metrics["total_load"] += route_load
        metrics["total_capacity"] += route_capacity
        
        metrics["routes"].append(route_metrics)
    
    # Set vehicle count from routes if not in summary
    if not summary:
        metrics["total_vehicles"] = len(routes)
    
    metrics["unassigned_jobs"] = len(unassigned)
    
    # Calculate utilization percentage
    if metrics["total_capacity"] > 0:
        metrics["utilization_percent"] = round((metrics["total_load"] / metrics["total_capacity"]) * 100, 1)
    elif metrics["total_load"] > 0:
        # If capacity not available but load is, estimate based on typical utilization
        metrics["utilization_percent"] = round((metrics["total_load"] / (metrics["total_load"] * 1.25)) * 100, 1)
    
    # Calculate cost per kg
    if metrics["total_load"] > 0:
        metrics["cost_per_kg"] = round(metrics["total_cost"] / metrics["total_load"], 2)
    
    return metrics

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
