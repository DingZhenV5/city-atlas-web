from pathlib import Path
import base64
root=Path('.')
lib=(root/'../../jinling/three.min.js').read_text()+'\n/*'+(root/'../../jinling/THREE-LICENSE.txt').read_text()+'*/'
code='\n'.join(Path(f+'.js').read_text() for f in ['model','temple','world','enrich','night','walk','play'])
for f in ['glaze','surface','normal']:
 code=code.replace('DATA'+f,base64.b64encode(Path(f+'.png').read_bytes()).decode())
Path('../../dist/jinling/temple.html').write_text(Path('page.in').read_text().replace('PROGRAM',code).replace('LIBRARY',lib))
