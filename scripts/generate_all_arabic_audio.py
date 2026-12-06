#!/usr/bin/env python3
"""Generate all offline Arabic learning audio using Gemini TTS; resumable on quota limits."""
from __future__ import annotations
import ast, base64, hashlib, json, os, re, subprocess, sys, time, urllib.error, urllib.request
from pathlib import Path

ROOT=Path(".")
MODEL="gemini-3.8-flash-lite-tts"
ENDPOINT="https://generativelanguage.googleapis.com/v1beta/interactions"
STATE_PATH=ROOT/".gemini-audio-state.json"
STATUS_PATH=ROOT/"generation-status.json"
MANIFEST_PATH=ROOT/"assets/audio/generated-manifest.json"
VOICE=os.environ.get("TTS_VOICE","Sulafat").strip()
CONFIRMED=os.environ.get("CONFIRM_FREE_TIER","").lower()=="true"
API_KEY=os.environ.get("GEMINI_API_KEY","").strip()
LETTER_SOUND={"أ":"أَ","ب":"بَ","ت":"تَ","ث":"ثَ","ج":"جَ","ح":"حَ","خ":"خَ","د":"دَ","ذ":"ذَ","ر":"رَ","ز":"زَ","س":"سَ","ش":"شَ","ص":"صَ","ض":"ضَ","ط":"طَ","ظ":"ظَ","ع":"عَ","غ":"غَ","ف":"فَ","ق":"قَ","ك":"كَ","ل":"لَ","م":"مَ","ن":"نَ","هـ":"هَ","ه":"هَ","و":"وَ","ي":"يَ"}
STYLE={
 "letter_name":"Clear, precise Modern Standard Arabic pronunciation for a young learner; measured pace, isolated word, no extra words.",
 "letter_sound":"Pronounce one Arabic letter with a short fatha vowel only; precise articulation, clean and brief educational delivery.",
 "word":"Warm, calm, clear Modern Standard Arabic for children; slightly slow, natural pronunciation, no added words.",
 "adhkar":"Respectful, clear Modern Standard Arabic; calm measured delivery, careful pronunciation, no singing and no added words."
}
def extract_array(source,pattern):
 m=re.search(pattern,source,re.S)
 if not m: raise RuntimeError("Could not locate required Arabic text data in project source.")
 return ast.literal_eval(m.group(1))
def build_tasks():
 ls=(ROOT/"letters/script.js").read_text(encoding="utf-8")
 ix=(ROOT/"index.html").read_text(encoding="utf-8")
 letters=extract_array(ls,r"const lettersData=(\[.*?\]);\s*const \$=")
 adhkar=extract_array(ix,r"const islamItems=(\[.*?\]);\s*const deeds=")
 tasks=[]
 for item in letters:
  slug,char,name,words=item[0],item[1],item[2],item[3]
  fs={"taa2":"taa-emphatic","haa2":"haa-light"}.get(slug,slug)
  tasks.append({"key":f"letter-name:{fs}","category":"letter_name","text":name,"path":f"assets/audio/letters/names/{fs}.mp3"})
  sound=LETTER_SOUND.get(char)
  if not sound: raise RuntimeError(f"Missing fatha pronunciation for {char!r}")
  tasks.append({"key":f"letter-sound:{fs}","category":"letter_sound","text":sound,"path":f"assets/audio/letters/sounds/{fs}.mp3"})
  for wi,word in enumerate(words,1):
   tasks.append({"key":f"word:{slug}:{wi:02d}","category":"word","text":word[0],"path":f"assets/audio/words/{slug}-{wi:02d}.mp3"})
 for n,item in enumerate(adhkar,1):
  tasks.append({"key":f"adhkar:{n:02d}","category":"adhkar","text":item[1],"path":f"assets/audio/adhkar/adhkar-{n:02d}.mp3","label":item[0]})
 return tasks
def extract_audio(response):
 direct=response.get("output_audio")
 encoded=direct.get("data") if isinstance(direct,dict) else None
 if not encoded:
  for step in response.get("steps",[]):
   if step.get("type")=="model_output":
    for part in step.get("content",[]):
     if part.get("type")=="audio" and part.get("data"): encoded=part["data"]
 if not encoded: raise RuntimeError("Gemini returned no audio data.")
 audio=base64.b64decode(encoded,validate=True)
 if len(audio)<44 or audio[:4]!=b"RIFF" or audio[8:12]!=b"WAVE": raise RuntimeError("Gemini did not return a valid WAV file.")
 return audio
def request_audio(task):
 payload={"model":MODEL,"input":[{"type":"user_input","content":[{"type":"text","text":task["text"],"annotations":[{"type":"speech_metadata","style":STYLE[task["category"]]}]}]}],"response_format":{"type":"audio"},"generation_config":{"speech_config":[{"voice":VOICE}]}}
 req=urllib.request.Request(ENDPOINT,data=json.dumps(payload,ensure_ascii=False).encode("utf-8"),headers={"Content-Type":"application/json","x-goog-api-key":API_KEY},method="POST")
 for attempt in range(5):
  try:
   with urllib.request.urlopen(req,timeout=240) as res: return extract_audio(json.loads(res.read().decode("utf-8")))
  except urllib.error.HTTPError as exc:
   try:
    body=json.loads(exc.read().decode("utf-8")); message=body.get("error",{}).get("message","")
   except Exception: message=""
   if exc.code in (429,500,502,503,504) and attempt<4:
    time.sleep(min(60,3**(attempt+1))); continue
   raise RuntimeError(f"Gemini API HTTP {exc.code}: {message[:500]}") from None
  except urllib.error.URLError as exc:
   if attempt<4: time.sleep(min(30,2**(attempt+1))); continue
   raise RuntimeError(f"Gemini network error: {exc.reason}") from None
 raise RuntimeError("Gemini retries exhausted.")
def convert_mp3(wav,target):
 target.parent.mkdir(parents=True,exist_ok=True)
 tw=target.with_suffix(".tmp.wav"); tm=target.with_suffix(".tmp.mp3")
 try:
  tw.write_bytes(wav)
  result=subprocess.run(["ffmpeg","-y","-hide_banner","-loglevel","error","-i",str(tw),"-codec:a","libmp3lame","-q:a","3","-ar","24000","-ac","1",str(tm)],capture_output=True,text=True,timeout=120)
  if result.returncode or not tm.exists() or tm.stat().st_size<1000: raise RuntimeError("MP3 conversion failed: "+result.stderr[-400:])
  tm.replace(target)
 finally:
  tw.unlink(missing_ok=True); tm.unlink(missing_ok=True)
def main():
 if not CONFIRMED: print("Stopped: confirm Free Tier and billing disabled.",file=sys.stderr); return 2
 if not API_KEY: print("Missing GitHub Actions secret GEMINI_API_KEY.",file=sys.stderr); return 2
 if VOICE not in {"Algieba","Sulafat","Aoede","Callirrhoe","Kore","Leda","Achernar","Despina","Erinome","Vindemiatrix"}: print("Unsupported voice.",file=sys.stderr); return 2
 all_tasks=build_tasks(); batch=os.environ.get("AUDIO_BATCH","all").strip()
 groups={"letters":{"letter_name","letter_sound"},"words":{"word"},"adhkar":{"adhkar"},"all":{"letter_name","letter_sound","word","adhkar"}}
 if batch not in groups: print("Unknown batch.",file=sys.stderr); return 2
 tasks=[t for t in all_tasks if t["category"] in groups[batch]]
 try: state=json.loads(STATE_PATH.read_text(encoding="utf-8")) if STATE_PATH.exists() else {}
 except Exception: state={}
 MANIFEST_PATH.parent.mkdir(parents=True,exist_ok=True)
 MANIFEST_PATH.write_text(json.dumps({"model":MODEL,"voice":VOICE,"files":[{"path":t["path"],"category":t["category"],"text":t["text"]} for t in all_tasks]},ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
 generated=skipped=0; failure=None
 for i,t in enumerate(tasks,1):
  digest=hashlib.sha256(t["text"].encode("utf-8")).hexdigest(); target=ROOT/t["path"]
  if state.get(t["key"])==digest and target.exists() and target.stat().st_size>1000: skipped+=1; continue
  try:
   print(f"[{i}/{len(tasks)}] {t['key']}",flush=True)
   convert_mp3(request_audio(t),target)
   state[t["key"]]=digest
   STATE_PATH.write_text(json.dumps(state,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
   generated+=1; time.sleep(1.5)
  except Exception as exc:
   failure={"key":t["key"],"message":str(exc)[:700]}
   print(f"Stopped at {t['key']}: {failure['message']}",file=sys.stderr); break
 completed=set(state); selected={t["key"] for t in tasks}
 status={"model":MODEL,"voice":VOICE,"batch":batch,"selected_count":len(tasks),"generated_this_run":generated,"already_complete":skipped,"completed_in_state":sum(1 for t in all_tasks if t["key"] in completed),"total_library_files":len(all_tasks),"complete":all(k in completed for k in selected),"failure":failure}
 STATUS_PATH.write_text(json.dumps(status,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
 print(json.dumps(status,ensure_ascii=False)); return 0
if __name__=="__main__": raise SystemExit(main())
