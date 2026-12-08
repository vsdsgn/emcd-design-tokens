import subprocess, pathlib, json, concurrent.futures, os
root=pathlib.Path.home()/'Desktop/recap-gen/claude-handoff-v2'
out=root/'originals-24fps'; out.mkdir(parents=True,exist_ok=True)
clips=[["genesis_reveal","20261207_164201","e91c5236-12a8-4fb1-b525-e73977c06497"],["genesis","20261207_164202","0e668e2b-4f2d-437b-850a-d45604f52d7d"],["genesis__journey","20261207_164202","b7f99c0c-830b-4bef-af59-368db0c432ad"],["journey","20261208_024658","0ea3ba2c-9541-40c6-bb0c-26cf5188eba2"],["rewards","20261208_024659","5dbb64ae-33cc-4fe4-8043-06c8a2d8409c"],["scale","20261208_024659","45773afe-c90a-4a68-8dff-afe178d52a8e"],["consistency","20261208_024658","0b3f46c6-d1d1-48cc-ab78-e04d8036a35f"],["best","20261208_024658","331df563-e9e7-40b8-afc5-53a314f40c9e"],["efficiency","20261208_024658","1f3ada3d-ebf7-485d-903d-0d5decf9ed38"],["dna","20261208_024715","fd48e75a-270b-439e-a0aa-96b741b6572e"],["poster","20261208_030409","b26487d3-09b4-4c42-8bea-8e3f1ae93ceb"],["next","20261208_024715","62c3fb0d-9090-45b7-84ff-4d56a6a6c5"],["journey__rewards","20261208_030410","f4c7b23b-d3ef-4db8-9bf4-631e80316ec9"],["rewards__scale","20261208_030409","ea835ab3-9785-41b1-8587-0891850ff5e0"],["scale__consistency","20261208_030409","6f8ade9a-9425-4574-ae7a-06e5a1fae601"],["consistency__best","20261208_030409","c23f8c76-9855-4503-b01d-c8b7b759354e"],["best__efficiency","20261208_030410","86926e8a-d56b-4944-856f-5258a8da70b9"],["efficiency__dna","20261208_030420","ee532264-5485-4170-ae46-647d99d0c2ce"],["dna__poster","20261208_030421","510df61e-02d6-4e8f-96f3-fd91947a5369"]]
def work(c):
 n,t,j=c; p=out/(n+'.mp4'); url=f'https://d8j0ntlcm91z4.cloudfront.net/user_36y3aBU5JUKHKljeHpg3sm2mZoI/hf_{t}_{j}.mp4'
 if not p.exists():
  tmp=out/(n+'.tmp')
  subprocess.run(['curl','-fsSL','--retry','2','--max-time','60',url,'-o',str(tmp)],check=True)
  subprocess.run(['/opt/homebrew/bin/ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(tmp),'-map','0:v:0','-c:v','copy','-an','-movflags','+faststart',str(p)],check=True);tmp.unlink()
 d=json.loads(subprocess.check_output(['/opt/homebrew/bin/ffprobe','-v','error','-show_streams','-show_format','-of','json',str(p)]))
 v=d['streams'][0]
 return dict(file=str(p.relative_to(root)),job_id=j,url=url,width=v['width'],height=v['height'],fps=v['r_frame_rate'],duration=float(d['format']['duration']),audio=False,bytes=p.stat().st_size)
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as ex:
 rows=list(ex.map(work,clips))
(root/'manifest.json').write_text(json.dumps({'status':'19/20 source clips available; poster__next pending','scene_order':['genesis','journey','rewards','scale','consistency','best','efficiency','dna','poster','next'],'clips':rows,'missing':['poster__next.mp4']},indent=2))
print('VERIFIED',len(rows),'files',sum(x['bytes'] for x in rows),'bytes')

