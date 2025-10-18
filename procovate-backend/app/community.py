"""
Community Management System - Innovators Hub
Handles posts, replies, and community interactions
"""

import sqlite3
from typing import List, Dict, Optional, Any
from datetime import datetime
import threading

class CommunityManager:
    def __init__(self, db_path: str = "./data/procovate.db"):
        import os
        self.db_path = os.path.abspath(db_path)
        self._lock = threading.Lock()
        self._init_community_tables()
    
    def _init_community_tables(self):
        """Initialize community tables in SQLite"""
        with sqlite3.connect(self.db_path) as conn:
            # Posts table
            conn.execute("""
                CREATE TABLE IF NOT EXISTS community_posts (
                    post_id INTEGER PRIMARY KEY AUTOINCREMENT,
                    project_id INTEGER,
                    user TEXT NOT NULL,
                    title TEXT NOT NULL,
                    message TEXT NOT NULL,
                    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    reply_count INTEGER DEFAULT 0
                )
            """)
            
            # Replies table
            conn.execute("""
                CREATE TABLE IF NOT EXISTS community_replies (
                    reply_id INTEGER PRIMARY KEY AUTOINCREMENT,
                    post_id INTEGER NOT NULL,
                    user TEXT NOT NULL,
                    message TEXT NOT NULL,
                    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (post_id) REFERENCES community_posts (post_id)
                )
            """)
            
            # Create indices for better performance
            conn.execute("CREATE INDEX IF NOT EXISTS idx_posts_project_id ON community_posts(project_id)")
            conn.execute("CREATE INDEX IF NOT EXISTS idx_posts_timestamp ON community_posts(timestamp DESC)")
            conn.execute("CREATE INDEX IF NOT EXISTS idx_replies_post_id ON community_replies(post_id)")
            
            conn.commit()
    
    def create_post(self, project_id: Optional[int], user: str, title: str, message: str) -> int:
        """
        Create a new community post
        Returns the post_id
        """
        with self._lock:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.execute(
                    "INSERT INTO community_posts (project_id, user, title, message) VALUES (?, ?, ?, ?)",
                    (project_id, user, title, message)
                )
                conn.commit()
                return cursor.lastrowid
    
    def create_reply(self, post_id: int, user: str, message: str) -> int:
        """
        Create a reply to a post
        Returns the reply_id
        """
        with self._lock:
            with sqlite3.connect(self.db_path) as conn:
                # Insert reply
                cursor = conn.execute(
                    "INSERT INTO community_replies (post_id, user, message) VALUES (?, ?, ?)",
                    (post_id, user, message)
                )
                
                # Update reply count
                conn.execute(
                    "UPDATE community_posts SET reply_count = reply_count + 1 WHERE post_id = ?",
                    (post_id,)
                )
                
                conn.commit()
                return cursor.lastrowid
    
    def get_posts_by_project(self, project_id: int, limit: int = 20, offset: int = 0) -> List[Dict[str, Any]]:
        """Get posts for a specific project"""
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            
            results = conn.execute("""
                SELECT post_id, project_id, user, title, message, timestamp, reply_count
                FROM community_posts
                WHERE project_id = ?
                ORDER BY timestamp DESC
                LIMIT ? OFFSET ?
            """, (project_id, limit, offset)).fetchall()
            
            posts = []
            for row in results:
                post = dict(row)
                post['replies'] = self._get_replies_for_post(post['post_id'], conn)
                posts.append(post)
            
            return posts
    
    def get_global_posts(self, limit: int = 20, offset: int = 0) -> List[Dict[str, Any]]:
        """Get global community posts (all projects)"""
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            
            results = conn.execute("""
                SELECT post_id, project_id, user, title, message, timestamp, reply_count
                FROM community_posts
                ORDER BY timestamp DESC
                LIMIT ? OFFSET ?
            """, (limit, offset)).fetchall()
            
            posts = []
            for row in results:
                post = dict(row)
                post['replies'] = self._get_replies_for_post(post['post_id'], conn)
                posts.append(post)
            
            return posts
    
    def _get_replies_for_post(self, post_id: int, conn: sqlite3.Connection) -> List[Dict[str, Any]]:
        """Get replies for a specific post"""
        conn.row_factory = sqlite3.Row
        
        results = conn.execute("""
            SELECT reply_id, user, message, timestamp
            FROM community_replies
            WHERE post_id = ?
            ORDER BY timestamp ASC
        """, (post_id,)).fetchall()
        
        return [dict(row) for row in results]
    
    def get_post_by_id(self, post_id: int) -> Optional[Dict[str, Any]]:
        """Get a specific post by ID"""
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            
            result = conn.execute("""
                SELECT post_id, project_id, user, title, message, timestamp, reply_count
                FROM community_posts
                WHERE post_id = ?
            """, (post_id,)).fetchone()
            
            if result:
                post = dict(result)
                post['replies'] = self._get_replies_for_post(post_id, conn)
                return post
            
            return None
    
    def get_user_posts(self, user: str, limit: int = 20, offset: int = 0) -> List[Dict[str, Any]]:
        """Get posts by a specific user"""
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            
            results = conn.execute("""
                SELECT post_id, project_id, user, title, message, timestamp, reply_count
                FROM community_posts
                WHERE user = ?
                ORDER BY timestamp DESC
                LIMIT ? OFFSET ?
            """, (user, limit, offset)).fetchall()
            
            return [dict(row) for row in results]
    
    def get_community_stats(self) -> Dict[str, int]:
        """Get community statistics"""
        with sqlite3.connect(self.db_path) as conn:
            # Total posts
            total_posts = conn.execute("SELECT COUNT(*) FROM community_posts").fetchone()[0]
            
            # Total replies
            total_replies = conn.execute("SELECT COUNT(*) FROM community_replies").fetchone()[0]
            
            # Active users (posted in last 30 days)
            active_users = conn.execute("""
                SELECT COUNT(DISTINCT user) FROM community_posts 
                WHERE timestamp > datetime('now', '-30 days')
            """).fetchone()[0]
            
            # Projects with posts
            projects_with_posts = conn.execute("""
                SELECT COUNT(DISTINCT project_id) FROM community_posts 
                WHERE project_id IS NOT NULL
            """).fetchone()[0]
            
            return {
                "total_posts": total_posts,
                "total_replies": total_replies,
                "active_users": active_users,
                "projects_with_posts": projects_with_posts
            }
    
    def search_posts(self, query: str, limit: int = 20) -> List[Dict[str, Any]]:
        """Search posts by title and message content"""
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            
            search_term = f"%{query}%"
            results = conn.execute("""
                SELECT post_id, project_id, user, title, message, timestamp, reply_count
                FROM community_posts
                WHERE title LIKE ? OR message LIKE ?
                ORDER BY timestamp DESC
                LIMIT ?
            """, (search_term, search_term, limit)).fetchall()
            
            posts = []
            for row in results:
                post = dict(row)
                post['replies'] = self._get_replies_for_post(post['post_id'], conn)
                posts.append(post)
            
            return posts