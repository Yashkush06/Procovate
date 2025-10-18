#!/usr/bin/env python3
"""
Start Procovate MVP with automatic frontend opening
"""

import uvicorn
import webbrowser
import threading
import time
import os
import sys
from pathlib import Path

# Change to the script's directory to ensure relative paths work
script_dir = Path(__file__).parent.absolute()
os.chdir(script_dir)

def open_frontend():
    """Open the frontend in browser after server starts"""
    # Wait for server to start
    time.sleep(3)
    
    # Check for UI in multiple locations
    ui_paths = [
        "./procovate-frontend/dist",
        "../procovate-frontend/dist",
        "./ui"
    ]
    
    ui_found = False
    for ui_path in ui_paths:
        if os.path.exists(ui_path):
            frontend_url = "http://127.0.0.1:8000/ui/"
            print(f"🌐 Opening UI: {frontend_url}")
            ui_found = True
            break
    
    if not ui_found:
        # Fallback to simple frontend
        frontend_path = Path(__file__).parent / "frontend.html"
        frontend_url = f"file:///{frontend_path.absolute()}"
        print(f"🌐 Opening simple frontend: {frontend_url}")
    
    webbrowser.open(frontend_url)

def main():
    """Start the Procovate MVP system"""
    print("🚀 Starting Procovate MVP")
    print("=" * 50)
    print("📊 Backend: http://127.0.0.1:8000")
    
    # Check for UI in multiple locations
    ui_paths = [
        "./procovate-frontend/dist",
        "../procovate-frontend/dist",
        "./ui"
    ]
    
    ui_found = any(os.path.exists(path) for path in ui_paths)
    if ui_found:
        print("🌐 Full UI: http://127.0.0.1:8000/ui/")
        print("✅ Community features enabled")
    else:
        print("🌐 Simple Frontend: Will open automatically")
    
    print("📚 API Docs: http://127.0.0.1:8000/docs")
    print("=" * 50)
    print("⏹️  Press Ctrl+C to stop")
    print()
    
    # Start frontend opener in background
    frontend_thread = threading.Thread(target=open_frontend, daemon=True)
    frontend_thread.start()
    
    try:
        # Start the server
        uvicorn.run(
            "app.main:app",
            host="127.0.0.1",
            port=8000,
            reload=False,  # Disable reload for cleaner output
            log_level="info"
        )
    except KeyboardInterrupt:
        print("\n👋 Procovate MVP stopped")
        print("✅ Shutdown complete")
    except Exception as e:
        print(f"\n❌ Failed to start: {e}")
        print("\n🔧 Troubleshooting:")
        print("   1. Make sure you're in the procovate-backend folder")
        print("   2. Check if port 8000 is available")
        print("   3. Install dependencies: pip install -r requirements.txt")
        return 1
    
    return 0

if __name__ == "__main__":
    exit(main())