#!/usr/bin/env node

/**
 * sync.js
 * A simple Node.js command line tool to sync the local folder with a remote SSH directory using rsync.
 * 
 * Modes:
 *   upload   - Upload local files to remote
 *   download - Download files from remote to local
 *   sync     - Watch local folder for modifications every 5 seconds and trigger upload when changes occur
 */

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

// ANSI escape codes for beautiful terminal output
const COLORS = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  red: '\x1b[31m'
};

const LOG = {
  info: (msg) => console.log(`${COLORS.blue}[INFO]${COLORS.reset} ${msg}`),
  success: (msg) => console.log(`${COLORS.green}[SUCCESS]${COLORS.reset} ${COLORS.bright}${msg}${COLORS.reset}`),
  warn: (msg) => console.log(`${COLORS.yellow}[WARN]${COLORS.reset} ${msg}`),
  error: (msg) => console.error(`${COLORS.red}[ERROR]${COLORS.reset} ${msg}`),
  event: (msg) => console.log(`${COLORS.magenta}[EVENT]${COLORS.reset} ${msg}`),
  debug: (msg) => console.log(`${COLORS.dim}[DEBUG] ${msg}${COLORS.reset}`)
};

const CONFIG_FILE = '.remote';
const EXCLUDES = ['.git', 'node_modules', '.DS_Store', CONFIG_FILE];

// Read remote configuration
function readRemoteConfig() {
  const configPath = path.join(process.cwd(), CONFIG_FILE);
  if (!fs.existsSync(configPath)) {
    LOG.error(`Configuration file '${COLORS.bright}${CONFIG_FILE}${COLORS.reset}' not found in the current directory.`);
    console.log(`\nTo set up, create a file named ${COLORS.bright}${CONFIG_FILE}${COLORS.reset} containing the remote path. Example:`);
    console.log(`${COLORS.cyan}root@sharemap.org:/mnt/datalarge${COLORS.reset}\n`);
    process.exit(1);
  }

  const content = fs.readFileSync(configPath, 'utf8').trim();
  if (!content) {
    LOG.error(`Configuration file '${CONFIG_FILE}' is empty.`);
    process.exit(1);
  }

  return content;
}

// Execute rsync command
function runRsync(direction, remotePath) {
  return new Promise((resolve, reject) => {
    // Construct local and remote paths
    // For rsync, adding a trailing slash to local directory ensures we copy its contents rather than the directory itself.
    const localPath = './';
    
    // Ensure remote path ends with a trailing slash to avoid creating nested directory folders in certain cases
    const formattedRemotePath = remotePath.endsWith('/') ? remotePath : `${remotePath}/`;

    const args = ['-avz'];
    
    // Add exclusions
    for (const exclude of EXCLUDES) {
      args.push('--exclude', exclude);
    }

    if (direction === 'upload') {
      args.push(localPath, formattedRemotePath);
      LOG.info(`Starting upload to ${COLORS.cyan}${formattedRemotePath}${COLORS.reset}...`);
    } else if (direction === 'download') {
      args.push(formattedRemotePath, localPath);
      LOG.info(`Starting download from ${COLORS.cyan}${formattedRemotePath}${COLORS.reset}...`);
    } else {
      return reject(new Error(`Invalid direction: ${direction}`));
    }

    LOG.debug(`Running command: rsync ${args.join(' ')}`);

    const rsync = spawn('rsync', args, { stdio: 'inherit' });

    rsync.on('close', (code) => {
      if (code === 0) {
        LOG.success(`rsync completed successfully.`);
        resolve();
      } else {
        LOG.error(`rsync process exited with code ${code}.`);
        reject(new Error(`rsync exited with code ${code}`));
      }
    });

    rsync.on('error', (err) => {
      LOG.error(`Failed to start rsync: ${err.message}`);
      reject(err);
    });
  });
}

// Recursively scan the folder for any file modification dates since the last check
function checkModifiedSince(dir, sinceTime) {
  let changedFiles = [];

  function scan(currentDir) {
    const files = fs.readdirSync(currentDir);
    for (const file of files) {
      // Skip excluded directories/files
      if (EXCLUDES.includes(file)) continue;

      const fullPath = path.join(currentDir, file);
      try {
        const stats = fs.statSync(fullPath);
        if (stats.isDirectory()) {
          scan(fullPath);
        } else if (stats.isFile()) {
          if (stats.mtimeMs > sinceTime) {
            changedFiles.push({
              path: path.relative(process.cwd(), fullPath),
              mtime: stats.mtimeMs
            });
          }
        }
      } catch (err) {
        // Ignore files that cannot be accessed or read
      }
    }
  }

  scan(dir);
  return changedFiles;
}

// Start watching for changes every 5 seconds (sync mode)
function startSyncMode(remotePath) {
  LOG.info(`Starting sync mode. Monitoring files in current directory every 5 seconds.`);
  LOG.info(`Excluding: ${COLORS.yellow}${EXCLUDES.join(', ')}${COLORS.reset}`);
  
  let lastCheckTime = Date.now();
  let isUploading = false;

  setInterval(async () => {
    if (isUploading) {
      LOG.debug(`Upload in progress. Skipping scan.`);
      return;
    }

    const checkStartTime = Date.now();
    try {
      const changedFiles = checkModifiedSince(process.cwd(), lastCheckTime);

      if (changedFiles.length > 0) {
        LOG.event(`Detected ${COLORS.bright}${changedFiles.length}${COLORS.reset} modified file(s):`);
        changedFiles.forEach(file => {
          LOG.event(`  - ${COLORS.yellow}${file.path}${COLORS.reset} (modified at ${new Date(file.mtime).toLocaleTimeString()})`);
        });

        isUploading = true;
        try {
          await runRsync('upload', remotePath);
          // Set the lastCheckTime to the moment before this check started.
          // This ensures any modifications during the sync run are caught in the next tick.
          lastCheckTime = checkStartTime;
        } catch (err) {
          LOG.error(`Auto-upload failed. Will retry on next file modification.`);
        } finally {
          isUploading = false;
        }
      }
    } catch (err) {
      LOG.error(`Error during directory scan: ${err.message}`);
    }
  }, 5000);
}

// Print command line tool usage
function printUsage() {
  console.log(`\n${COLORS.bright}${COLORS.blue}Folder Sync CLI Tool${COLORS.reset}`);
  console.log(`Usage: node sync.js [mode]`);
  console.log(`\nModes:`);
  console.log(`  ${COLORS.green}upload${COLORS.reset}    - Upload local folder to remote destination`);
  console.log(`  ${COLORS.green}download${COLORS.reset}  - Download remote destination files to local folder`);
  console.log(`  ${COLORS.green}sync${COLORS.reset}      - Watch folder every 5 seconds and auto-upload on changes`);
  console.log();
}

// Main execution flow
function main() {
  const args = process.argv.slice(2);
  const mode = args[0];

  if (!mode || !['upload', 'download', 'sync'].includes(mode)) {
    printUsage();
    process.exit(1);
  }

  const remotePath = readRemoteConfig();
  LOG.info(`Remote path: ${COLORS.cyan}${remotePath}${COLORS.reset}`);

  if (mode === 'upload') {
    runRsync('upload', remotePath).catch(() => process.exit(1));
  } else if (mode === 'download') {
    runRsync('download', remotePath).catch(() => process.exit(1));
  } else if (mode === 'sync') {
    startSyncMode(remotePath);
  }
}

main();
