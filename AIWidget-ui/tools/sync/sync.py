#!/usr/bin/env python3
import os
import sys
import time
import argparse
import subprocess
import fnmatch
from pathlib import Path

def find_remote_config():
    """
    Looks for the .remote configuration file starting from the current working directory,
    then in the script directory.
    """
    cwd = Path.cwd()
    script_dir = Path(__file__).resolve().parent

    candidates = [
        cwd / ".remote",
        script_dir / ".remote",
        cwd.parent / ".remote",
    ]

    for candidate in candidates:
        if candidate.is_file():
            return candidate
    return None

def read_config(config_path):
    """
    Parses the .remote file which contains key-value pairs (e.g. REMOTE=..., FILTER1=...).
    """
    config = {}
    try:
        with open(config_path, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if not line or line.startswith("#"):
                    continue
                if "=" in line:
                    key, val = line.split("=", 1)
                    config[key.strip()] = val.strip()
    except Exception as e:
        print(f"Error reading configuration file '{config_path}': {e}", file=sys.stderr)
        sys.exit(1)
    
    if "REMOTE" not in config:
        print(f"Error: The configuration file '{config_path}' must contain a 'REMOTE' key.", file=sys.stderr)
        sys.exit(1)
        
    return config

def run_rsync(source, destination, filters=None):
    """
    Executes rsync with subfolder exclusion and optional file filters.
    """
    cmd = ["rsync", "-avz"]
    
    # Exclude script, runner script, and config file explicitly
    cmd.extend(["--exclude", "sync.py"])
    cmd.extend(["--exclude", "sync.sh"])
    cmd.extend(["--exclude", ".remote"])
    
    if filters:
        for f in filters:
            cmd.extend(["--include", f])
        # Always exclude subfolders
        cmd.extend(["--exclude", "*/"])
        # Exclude everything else (other files in top-level directory)
        cmd.extend(["--exclude", "*"])
    else:
        # No specific filters; sync all top-level files except the excluded ones and subfolders
        cmd.extend(["--exclude", "*/"])
        
    cmd.extend([source, destination])
    
    print(f"Executing: {' '.join(cmd)}")
    try:
        subprocess.run(cmd, check=True)
        print("rsync completed successfully.")
        return True
    except subprocess.CalledProcessError as e:
        print(f"Error during rsync execution: {e}", file=sys.stderr)
        return False

def get_latest_mod_time(directory, filters=None):
    """
    Checks the local directory for the latest modification time of files.
    Only checks files in the top-level directory (since subfolders are excluded).
    If filters are provided, only checks files matching those filters.
    """
    max_mtime = 0.0
    ignored_files = {".remote", "sync.py", "sync.sh"}
    try:
        # We only check files directly under 'directory'
        for entry in os.scandir(directory):
            if entry.is_file():
                filename = entry.name
                if filename in ignored_files:
                    continue
                
                # If filters are provided, file must match at least one filter
                if filters:
                    if not any(fnmatch.fnmatch(filename, pat) for pat in filters):
                        continue
                
                try:
                    mtime = entry.stat().st_mtime
                    if mtime > max_mtime:
                        max_mtime = mtime
                except OSError:
                    pass
    except OSError as e:
        print(f"Error scanning directory {directory}: {e}", file=sys.stderr)
    return max_mtime

def main():
    parser = argparse.ArgumentParser(
        description="Simple python CLI tool for rsync-based file synchronization with filtering support."
    )
    parser.add_argument(
        "mode",
        choices=["upload", "download", "sync"],
        help="The operation mode: 'upload' to copy local to remote, 'download' to copy remote to local, or 'sync' to watch and upload changes."
    )
    args = parser.parse_args()

    config_path = find_remote_config()
    if not config_path:
        print("Error: Could not find '.remote' file in the current folder, script folder, or parent folder.", file=sys.stderr)
        sys.exit(1)

    config = read_config(config_path)
    remote_path = config["REMOTE"]
    
    # Extract filter patterns (e.g. FILTER1, FILTER2, FILTER9, etc.)
    filters = []
    for key, val in config.items():
        if key.startswith("FILTER") and val:
            filters.append(val)
            
    local_dir = str(config_path.parent)
    
    print(f"Using configuration: {config_path}")
    print(f"Local Directory:      {local_dir}")
    print(f"Remote Destination:   {remote_path}")
    if filters:
        print(f"Filters:              {', '.join(filters)}")
    print(f"Subfolders:           ALWAYS EXCLUDED")
    print("-" * 50)

    # For rsync, to copy the contents of local_dir to remote_path, source should be local_dir + "/"
    # To copy the contents of remote_path to local_dir, source should be remote_path + "/" and destination local_dir + "/"
    local_src = local_dir.rstrip("/") + "/"
    remote_src = remote_path.rstrip("/") + "/"

    if args.mode == "upload":
        print("Starting Upload...")
        success = run_rsync(local_src, remote_path, filters)
        sys.exit(0 if success else 1)

    elif args.mode == "download":
        print("Starting Download...")
        success = run_rsync(remote_src, local_src, filters)
        sys.exit(0 if success else 1)

    elif args.mode == "sync":
        print("Starting Sync (File Watcher Mode)...")
        print("Press Ctrl+C to stop.")
        
        # Initialize the last check time
        last_check_time = get_latest_mod_time(local_dir, filters)
        print(f"Initial folder check complete. Latest file mod time: {time.ctime(last_check_time) if last_check_time > 0 else 'N/A'}")
        
        try:
            while True:
                time.sleep(5)
                current_latest = get_latest_mod_time(local_dir, filters)
                if current_latest > last_check_time:
                    print(f"\n[{time.strftime('%Y-%m-%d %H:%M:%S')}] Change detected! File updated at: {time.ctime(current_latest)}")
                    print("Triggering upload...")
                    run_rsync(local_src, remote_path, filters)
                    last_check_time = get_latest_mod_time(local_dir, filters)
        except KeyboardInterrupt:
            print("\nSync stopped by user.")
            sys.exit(0)

if __name__ == "__main__":
    main()
