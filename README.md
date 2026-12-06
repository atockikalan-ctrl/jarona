# JARONA — Python Studio

A browser-based Python IDE powered by **Pyodide 314.0.8** (CPython compiled to WebAssembly). Python executes on the user's device in a dedicated browser Web Worker; JARONA does not send Python source code to a JARONA server.

## Deploy to Cloudflare Pages

Connect this repository to Cloudflare Pages:

- Repository: `atockikalan-ctrl/jarona`
- Production branch: `main`
- Framework preset: `None`
- Build command: leave blank (or `exit 0`)
- Build output directory: `/`

The site is static. The included `_headers` file enables cross-origin isolation, which is needed for interactive terminal input and Python interrupt support. The Pyodide runtime and package files are downloaded from the version-pinned jsDelivr CDN.

## Features

- CPython running in a module-type Web Worker, keeping the editor responsive during computation.
- Automatic loading of packages included in the Pyodide distribution by scanning imports across project files.
- Additional compatible package installation through `micropip`.
- Interactive `input()` terminal, using SharedArrayBuffer when the site is cross-origin isolated.
- Stop execution using Pyodide's interrupt buffer.
- Multiple Python files, imports between project files, and a shared virtual project directory.
- Python file reads and writes through Pyodide's virtual filesystem.
- ZIP project export, individual file download, upload, and browser-local autosave.
- JavaScript interoperability through Pyodide's normal `js` module.

## Local testing

Because this project uses a module Web Worker and cross-origin isolation headers, do not open `index.html` directly as a `file://` URL. Deploy to Cloudflare Pages or serve the folder from a local HTTP server that also sends the two headers in `_headers`.

## Compatibility notes

Pyodide is real CPython compiled to WebAssembly, not a full desktop operating system. The Python standard library and many packages work, and Pyodide-built WebAssembly wheels plus pure-Python wheels can be installed. Packages that require unsupported native extensions, OS processes, unrestricted system access, or desktop GUI frameworks may not work. Network access, threading, and some filesystem behavior also differ from desktop Python.

Packages installed at runtime and files created only in the virtual filesystem are session-local. Export a ZIP to keep a copy of the whole project. Source files autosave in the current browser's local storage and do not automatically sync between devices.

## Privacy

Python code runs locally in the browser. Runtime and package downloads come from jsDelivr; packages installed from PyPI are downloaded by the browser runtime. Do not enter secrets into projects on shared or school devices.
