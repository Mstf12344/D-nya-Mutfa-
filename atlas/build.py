#!/usr/bin/env python3
"""Atlas katmanını index.html içine yerleştirir (tekrar çalıştırılabilir)."""
import re,sys,pathlib
root=pathlib.Path(__file__).resolve().parent.parent
p=root/'index.html'; s=p.read_text(encoding='utf8')
css=(root/'atlas/atlas.css').read_text(encoding='utf8')
js=(root/'atlas/atlas.js').read_text(encoding='utf8')
def put(s,tag,body,anchor):
    block=f'<!--{tag}-->\n{body}\n<!--/{tag}-->'
    if f'<!--{tag}-->' in s:
        return re.sub(rf'<!--{tag}-->.*?<!--/{tag}-->',lambda m:block,s,flags=re.S)
    i=s.rindex(anchor); return s[:i]+block+'\n'+s[i:]
s=put(s,'ATLAS-CSS','<style id="atlas-css">\n'+css+'\n</style>','</head>')
s=put(s,'ATLAS-JS','<script id="atlas-js">\n'+js+'\n</script>','</body>')
p.write_text(s,encoding='utf8'); print('ok',len(s))
