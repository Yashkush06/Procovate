#!/usr/bin/env python3
"""
Root level startup script for Procovate
"""
import os
import sys
from pathlib import Path

def main():
    print("🚀 Starting Procovate - AI-Powered Project Discovery Platform")
    print("=" * 60)
    
    # Change to backend directory
    backend_dir = Path(__file__).parent / "procovate-backend"
    if not backend_dir.exists():
        print("❌ Backend directory not found!")
        return 1
    
    os.chdir(backend_dir)
    
    # Import and run the backend startup
    try:
        import subprocess
        import sys
        result = subprocess.run([sys.executable, "start_procovate.py"], cwd=backend_dir)
        return result.returncode
    except Exception as e:
        print(f"❌ Failed to start backend: {e}")
        print("💡 Make sure you're in the project root directory")
        return 1

if __name__ == "__main__":
    exit(main())