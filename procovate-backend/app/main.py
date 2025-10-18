"""
Procovate MVP - FastAPI Backend
Main application entry point with all API routes
"""

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from starlette.responses import FileResponse
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import os
from datetime import datetime
from dotenv import load_dotenv

from .recommender import ProjectRecommender
from .community import CommunityManager
from .db import init_database

# Load environment variables
load_dotenv()

app = FastAPI(
    title="Procovate MVP",
    description="Project recommendation system with LLM enhancement and community features",
    version="1.0.0"
)

# CORS middleware - Allow all origins for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your domain
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# Custom StaticFiles class to handle SPA routing
class SPAStaticFiles(StaticFiles):
    async def get_response(self, path: str, scope):
        try:
            return await super().get_response(path, scope)
        except Exception as e:
            # Only return index.html for non-asset requests (SPA routing)
            # Don't interfere with actual asset files
            if path.startswith('assets/') or '.' in path.split('/')[-1]:
                # This is likely an asset file, re-raise the exception
                raise e
            # For SPA routing, return index.html for any non-file requests
            return FileResponse(os.path.join(self.directory, "index.html"))

# Mount static files for UI (serve built React app)
ui_paths = [
    "../procovate-frontend/dist",
    "./procovate-frontend/dist",
    "./ui"
]

ui_mounted = False
for ui_path in ui_paths:
    if os.path.exists(ui_path):
        # Mount assets directory separately for proper static file serving
        assets_path = os.path.join(ui_path, "assets")
        if os.path.exists(assets_path):
            app.mount("/assets", StaticFiles(directory=assets_path), name="assets")
            print(f"✅ Assets mounted from: {os.path.abspath(assets_path)}")
        
        # Mount UI with SPA routing
        app.mount("/ui", SPAStaticFiles(directory=ui_path, html=True), name="ui")
        print(f"✅ UI mounted from: {os.path.abspath(ui_path)}")
        ui_mounted = True
        break

if not ui_mounted:
    print("⚠️  No UI directory found. Available paths checked:")
    for path in ui_paths:
        print(f"   - {os.path.abspath(path)} {'✅' if os.path.exists(path) else '❌'}")

# Initialize components
recommender = ProjectRecommender()
community_manager = CommunityManager()

@app.on_event("startup")
async def startup_event():
    """Initialize database and load embeddings on startup"""
    init_database()
    await recommender.initialize()

# Request/Response Models
class SearchRequest(BaseModel):
    query: str
    limit: Optional[int] = 10
    offset: Optional[int] = 0

class SearchResponse(BaseModel):
    projects: List[Dict[str, Any]]
    query_info: Dict[str, Any]
    llm_enhancement: Optional[Dict[str, Any]] = None

class FeedbackRequest(BaseModel):
    project_id: int
    feedback: str  # "upvote" or "downvote"

class CommunityPostRequest(BaseModel):
    project_id: Optional[int] = None
    user: str
    title: str
    message: str

class CommunityReplyRequest(BaseModel):
    post_id: int
    user: str
    message: str

# API Routes
@app.post("/search", response_model=SearchResponse)
async def search_projects(request: SearchRequest):
    """
    Search and rank projects based on natural language query with pagination
    """
    try:
        results = await recommender.search(
            query=request.query,
            top_k=request.limit or 10,
            offset=request.offset or 0
        )
        return SearchResponse(**results)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/feedback")
async def submit_feedback(request: FeedbackRequest):
    """
    Submit thumbs up/down feedback for a project
    """
    try:
        if request.feedback not in ["upvote", "downvote"]:
            raise HTTPException(status_code=400, detail="Feedback must be 'upvote' or 'downvote'")
        
        result = recommender.submit_feedback(request.project_id, request.feedback)
        return {"success": True, "feedback_counts": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/project/{project_id}")
async def get_project_details(project_id: int):
    """
    Get full project metadata with community posts
    """
    try:
        project = recommender.get_project_by_id(project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")
        
        # Get community posts for this project
        community_posts = community_manager.get_posts_by_project(project_id, limit=10)
        
        return {
            "project": project,
            "community_posts": community_posts
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/community/post")
async def create_community_post(request: CommunityPostRequest):
    """
    Create a new community post in Innovators Hub
    """
    try:
        post_id = community_manager.create_post(
            request.project_id,
            request.user,
            request.title,
            request.message
        )
        return {"success": True, "post_id": post_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/community/get")
async def get_community_posts(
    project_id: Optional[int] = None,
    limit: int = 20,
    offset: int = 0
):
    """
    Get community posts (global feed or project-specific)
    """
    try:
        if project_id:
            posts = community_manager.get_posts_by_project(project_id, limit, offset)
        else:
            posts = community_manager.get_global_posts(limit, offset)
        
        return {"posts": posts}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/community/reply")
async def create_community_reply(request: CommunityReplyRequest):
    """
    Reply to a community post
    """
    try:
        reply_id = community_manager.create_reply(
            request.post_id,
            request.user,
            request.message
        )
        return {"success": True, "reply_id": reply_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/community/stats")
async def get_community_stats():
    """
    Get community statistics
    """
    try:
        stats = community_manager.get_community_stats()
        return {"stats": stats}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))



@app.get("/")
async def root():
    """Root endpoint with basic info"""
    return {
        "message": "🚀 Procovate MVP Backend API",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
        "health": "/health",
        "endpoints": {
            "search": "POST /search",
            "feedback": "POST /feedback",
            "project_details": "GET /project/{id}",
            "community_post": "POST /community/post",
            "community_get": "GET /community/get",
            "community_reply": "POST /community/reply"
        }
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)