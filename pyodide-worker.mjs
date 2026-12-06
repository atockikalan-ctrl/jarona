import { loadPyodide } from "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.mjs";
let pyodide=null, projectDir="/home/pyodide/project";
function send(type,extra={}){self.postMessage({type,...extra});}
function ensureProject(){
  try{pyodide.FS.mkdirTree(projectDir);}catch{}
  const p=JSON.stringify(projectDir);
  pyodide.runPython("import os, sys\nos.makedirs("+p+", exist_ok=True)\nos.chdir("+p+")\nif "+p+" not in sys.path:\n    sys.path.insert(0, "+p+")");
}
function writeProjectFiles(files){
  ensureProject();
  for(const [name,content] of Object.entries(files||{})){
    if(/^[A-Za-z0-9_.-]+\.py$/.test(name))pyodide.FS.writeFile(projectDir+"/"+name,content,{encoding:"utf8"});
  }
  pyodide.runPython("import importlib; importlib.invalidate_caches()");
}
function setupStdin(buffer){
  if(!buffer)return;
  const header=new Int32Array(buffer,0,2), bytes=new Uint8Array(buffer,8);
  pyodide.setStdin({stdin:()=>{
    if(setupStdin.cursor>=setupStdin.length){
      Atomics.store(header,0,0);send("input-needed");Atomics.wait(header,0,0);
      setupStdin.length=Atomics.load(header,1);setupStdin.cursor=0;
    }
    if(setupStdin.cursor>=setupStdin.length)return 10;
    return bytes[setupStdin.cursor++];
  }});
  setupStdin.cursor=0;setupStdin.length=0;
}
async function initialize(m){
  send("status",{message:"Loading Pyodide "+m.version+"…"});
  pyodide=await loadPyodide({indexURL:"https://cdn.jsdelivr.net/pyodide/v314.0.8/full/"});
  pyodide.setStdout({batched:text=>send("stdout",{text})});
  pyodide.setStderr({batched:text=>send("stderr",{text})});
  if(m.interruptBuffer)pyodide.setInterruptBuffer(new Int32Array(m.interruptBuffer));
  setupStdin(m.stdinBuffer);ensureProject();send("status",{message:"Pyodide ready",ready:true});
}
async function run(m){
  try{writeProjectFiles(m.files);await pyodide.loadPackagesFromImports(Object.values(m.files||{}).join("\n")+"\n"+m.code);await pyodide.runPythonAsync(m.code,{filename:m.filename||"<exec>"});send("run-done");}
  catch(error){send("run-error",{error:error?.message||String(error)});}
}
async function installPackage(name){
  try{await pyodide.loadPackage("micropip");const micropip=pyodide.pyimport("micropip");try{await micropip.install(name);}finally{micropip.destroy();}send("install-done",{package:name});}
  catch(error){send("install-error",{error:error?.message||String(error)});}
}
async function exportZip(files){
  try{
    writeProjectFiles(files);
    const p=JSON.stringify(projectDir);
    const source="import os, zipfile\n_zip_path='/tmp/jarona-project.zip'\nwith zipfile.ZipFile(_zip_path,'w',zipfile.ZIP_DEFLATED) as _zip:\n    for _root,_dirs,_files in os.walk("+p+"):\n        for _file in _files:\n            _full=os.path.join(_root,_file)\n            _zip.write(_full,os.path.relpath(_full,"+p+"))";
    await pyodide.runPythonAsync(source);
    const bytes=pyodide.FS.readFile("/tmp/jarona-project.zip").slice();
    self.postMessage({type:"download-zip",bytes},[bytes.buffer]);
  }catch(error){send("worker-error",{error:"ZIP export failed: "+(error?.message||String(error))});}
}
self.onmessage=async event=>{
  const m=event.data||{};
  try{if(m.type==="init")await initialize(m);else if(m.type==="run"&&pyodide)await run(m);else if(m.type==="install"&&pyodide)await installPackage(m.package);else if(m.type==="export-zip"&&pyodide)await exportZip(m.files);}
  catch(error){send("worker-error",{error:error?.message||String(error)});}
};