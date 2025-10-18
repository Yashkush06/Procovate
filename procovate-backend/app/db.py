"""
Database initialization and utilities
"""

import sqlite3
import os
from typing import Optional

def init_database(db_path: str = "./data/procovate.db") -> None:
    """
    Initialize the SQLite database with all required tables
    """
    # Convert to absolute path
    db_path = os.path.abspath(db_path)
    # Ensure data directory exists
    os.makedirs(os.path.dirname(db_path), exist_ok=True)
    
    with sqlite3.connect(db_path) as conn:
        # Enable foreign key constraints
        conn.execute("PRAGMA foreign_keys = ON")
        
        # Projects table (for caching CSV data with feedback integration)
        conn.execute("""
            CREATE TABLE IF NOT EXISTS projects (
                project_id INTEGER PRIMARY KEY,
                project_name TEXT NOT NULL,
                description TEXT,
                domain TEXT,
                tags TEXT,
                technologies TEXT,
                languages TEXT,
                achievements TEXT,
                unique_points TEXT,
                likes INTEGER DEFAULT 0,
                rating REAL DEFAULT 0.0,
                contributors INTEGER DEFAULT 0,
                created_year INTEGER,
                organization TEXT,
                project_owner TEXT,
                feedback_score REAL DEFAULT 0.0,
                last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        # Feedback table
        conn.execute("""
            CREATE TABLE IF NOT EXISTS feedback (
                project_id INTEGER PRIMARY KEY,
                upvotes INTEGER DEFAULT 0,
                downvotes INTEGER DEFAULT 0,
                last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (project_id) REFERENCES projects (project_id)
            )
        """)
        
        # User feedback tracking
        conn.execute("""
            CREATE TABLE IF NOT EXISTS user_feedback (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                project_id INTEGER,
                user_id TEXT,
                feedback_type TEXT CHECK (feedback_type IN ('upvote', 'downvote')),
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(project_id, user_id),
                FOREIGN KEY (project_id) REFERENCES projects (project_id)
            )
        """)
        
        # Community posts
        conn.execute("""
            CREATE TABLE IF NOT EXISTS community_posts (
                post_id INTEGER PRIMARY KEY AUTOINCREMENT,
                project_id INTEGER,
                user TEXT NOT NULL,
                title TEXT NOT NULL,
                message TEXT NOT NULL,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                reply_count INTEGER DEFAULT 0,
                FOREIGN KEY (project_id) REFERENCES projects (project_id)
            )
        """)
        
        # Community replies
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
        conn.execute("CREATE INDEX IF NOT EXISTS idx_projects_domain ON projects(domain)")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_projects_rating ON projects(rating DESC)")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_projects_likes ON projects(likes DESC)")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_feedback_project ON feedback(project_id)")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_posts_project ON community_posts(project_id)")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_posts_timestamp ON community_posts(timestamp DESC)")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_replies_post ON community_replies(post_id)")
        
        conn.commit()
        print(f"Database initialized at {db_path}")

def get_connection(db_path: str = "./data/procovate.db") -> sqlite3.Connection:
    """Get a database connection"""
    db_path = os.path.abspath(db_path)
    return sqlite3.connect(db_path)

def execute_query(query: str, params: tuple = (), db_path: str = "./data/procovate.db") -> list:
    """Execute a query and return results"""
    db_path = os.path.abspath(db_path)
    with sqlite3.connect(db_path) as conn:
        conn.row_factory = sqlite3.Row
        cursor = conn.execute(query, params)
        return [dict(row) for row in cursor.fetchall()]

def execute_update(query: str, params: tuple = (), db_path: str = "./data/procovate.db") -> int:
    """Execute an update/insert query and return affected rows"""
    db_path = os.path.abspath(db_path)
    with sqlite3.connect(db_path) as conn:
        cursor = conn.execute(query, params)
        conn.commit()
        return cursor.rowcount

def backup_database(source_path: str = "./data/procovate.db", backup_path: Optional[str] = None) -> str:
    """Create a backup of the database"""
    if backup_path is None:
        from datetime import datetime
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        backup_path = f"./data/procovate_backup_{timestamp}.db"
    
    # Ensure backup directory exists
    os.makedirs(os.path.dirname(backup_path), exist_ok=True)
    
    with sqlite3.connect(source_path) as source:
        with sqlite3.connect(backup_path) as backup:
            source.backup(backup)
    
    print(f"Database backed up to {backup_path}")
    return backup_path