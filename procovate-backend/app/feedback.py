"""
Feedback Management System
Handles upvote/downvote feedback with SQLite persistence
"""

import sqlite3
from typing import Dict, Optional
from datetime import datetime
import threading

class FeedbackManager:
    def __init__(self, db_path: str = "./data/procovate.db"):
        self.db_path = db_path
        self._lock = threading.Lock()
        self._init_feedback_table()
    
    def _init_feedback_table(self):
        """Initialize feedback table in SQLite"""
        with sqlite3.connect(self.db_path) as conn:
            conn.execute("""
                CREATE TABLE IF NOT EXISTS feedback (
                    project_id INTEGER PRIMARY KEY,
                    upvotes INTEGER DEFAULT 0,
                    downvotes INTEGER DEFAULT 0,
                    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """)
            
            # Create user feedback tracking table
            conn.execute("""
                CREATE TABLE IF NOT EXISTS user_feedback (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    project_id INTEGER,
                    user_id TEXT,
                    feedback_type TEXT,
                    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    UNIQUE(project_id, user_id)
                )
            """)
            conn.commit()
    
    def submit_feedback(self, project_id: int, user_id: Optional[str], feedback_type: str) -> Dict[str, int]:
        """
        Submit feedback for a project
        Returns updated feedback counts
        """
        with self._lock:
            with sqlite3.connect(self.db_path) as conn:
                # Check if user already provided feedback
                if user_id:
                    existing = conn.execute(
                        "SELECT feedback_type FROM user_feedback WHERE project_id = ? AND user_id = ?",
                        (project_id, user_id)
                    ).fetchone()
                    
                    if existing:
                        old_feedback = existing[0]
                        # Update existing feedback
                        conn.execute(
                            "UPDATE user_feedback SET feedback_type = ?, timestamp = CURRENT_TIMESTAMP WHERE project_id = ? AND user_id = ?",
                            (feedback_type, project_id, user_id)
                        )
                        
                        # Adjust counts (remove old, add new)
                        if old_feedback == "upvote":
                            conn.execute(
                                "UPDATE feedback SET upvotes = upvotes - 1 WHERE project_id = ?",
                                (project_id,)
                            )
                        else:
                            conn.execute(
                                "UPDATE feedback SET downvotes = downvotes - 1 WHERE project_id = ?",
                                (project_id,)
                            )
                    else:
                        # Insert new user feedback
                        conn.execute(
                            "INSERT INTO user_feedback (project_id, user_id, feedback_type) VALUES (?, ?, ?)",
                            (project_id, user_id, feedback_type)
                        )
                
                # Update or insert feedback counts
                conn.execute(
                    "INSERT OR IGNORE INTO feedback (project_id) VALUES (?)",
                    (project_id,)
                )
                
                if feedback_type == "upvote":
                    conn.execute(
                        "UPDATE feedback SET upvotes = upvotes + 1, last_updated = CURRENT_TIMESTAMP WHERE project_id = ?",
                        (project_id,)
                    )
                else:  # downvote
                    conn.execute(
                        "UPDATE feedback SET downvotes = downvotes + 1, last_updated = CURRENT_TIMESTAMP WHERE project_id = ?",
                        (project_id,)
                    )
                
                conn.commit()
                
                # Return updated counts
                return self.get_feedback_counts(project_id)
    
    def get_feedback_counts(self, project_id: int) -> Dict[str, int]:
        """Get feedback counts for a project"""
        with sqlite3.connect(self.db_path) as conn:
            result = conn.execute(
                "SELECT upvotes, downvotes FROM feedback WHERE project_id = ?",
                (project_id,)
            ).fetchone()
            
            if result:
                return {
                    "upvotes": result[0],
                    "downvotes": result[1],
                    "total": result[0] + result[1]
                }
            else:
                return {"upvotes": 0, "downvotes": 0, "total": 0}
    
    def get_user_feedback(self, project_id: int, user_id: str) -> Optional[str]:
        """Get user's feedback for a project"""
        with sqlite3.connect(self.db_path) as conn:
            result = conn.execute(
                "SELECT feedback_type FROM user_feedback WHERE project_id = ? AND user_id = ?",
                (project_id, user_id)
            ).fetchone()
            
            return result[0] if result else None
    
    def get_top_projects_by_feedback(self, limit: int = 10) -> list:
        """Get top projects by positive feedback ratio"""
        with sqlite3.connect(self.db_path) as conn:
            results = conn.execute("""
                SELECT project_id, upvotes, downvotes,
                       CASE WHEN (upvotes + downvotes) > 0 
                            THEN CAST(upvotes AS FLOAT) / (upvotes + downvotes)
                            ELSE 0 END as positive_ratio
                FROM feedback
                WHERE (upvotes + downvotes) >= 5
                ORDER BY positive_ratio DESC, (upvotes + downvotes) DESC
                LIMIT ?
            """, (limit,)).fetchall()
            
            return [
                {
                    "project_id": row[0],
                    "upvotes": row[1],
                    "downvotes": row[2],
                    "positive_ratio": row[3]
                }
                for row in results
            ]