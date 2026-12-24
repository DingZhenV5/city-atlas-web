import os,runpy,shutil
from pathlib import Path
root=Path(__file__).resolve().parent
os.chdir(root)
offline=root.parent/'02_网页与录屏'
Path('assets').mkdir(exist_ok=True)
runpy.run_path('make.py')
for file in Path('assets').glob('*.js'):shutil.copy2(file,offline/'assets'/file.name)
shutil.copy2('金陵四景·玄武湖.html',offline/'金陵四景·城境.html')
