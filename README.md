# JARONA — Python Studio

A browser-based Python playground powered by Pyodide (CPython compiled to WebAssembly).

## Run locally
Open `index.html` in a modern browser with an internet connection. The Python runtime is downloaded from jsDelivr when the page loads.

## Deploy to Cloudflare Pages
Create or open the Pages project named `jarona` and connect this repository:
- Repository: `atockikalan-ctrl/jarona`
- Production branch: `main`
- Framework preset: `None`
- Build command: leave blank (or `exit 0`)
- Build output directory: `/`

The site is static; no server-side build is required.

## Features
- Python execution in the browser
- Multiple .py files with browser-local autosave
- Upload and download Python files
- Package installation for Pyodide-compatible packages
- Responsive editor and output terminal

## Runtime limits
This runs Python inside the browser sandbox. It supports the Python standard library and packages built for Pyodide, but it cannot run every desktop Python program, native OS command, arbitrary binary extension, or unrestricted filesystem operation. Files are stored in this browser's local storage and are not synced between devices.
