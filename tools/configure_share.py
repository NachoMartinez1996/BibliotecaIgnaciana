import argparse,json,re
from pathlib import Path
from urllib.parse import urlsplit
import qrcode
p=argparse.ArgumentParser();p.add_argument('root',type=Path);p.add_argument('url');p.add_argument('--message',default='Te comparto esta aplicación web.');a=p.parse_args();u=urlsplit(a.url)
if u.scheme!='https' or not u.netloc or u.username or u.password: p.error('Ingresá una URL pública HTTPS.')
f=a.root/'components/share.js';s=f.read_text(encoding='utf-8')
for key,value in [('PUBLIC_URL',a.url),('SHARE_MESSAGE',a.message)]:
 s,count=re.subn(r'(?m)^export const '+key+r' = .*?;$',lambda _: 'export const '+key+' = '+json.dumps(value,ensure_ascii=False)+';',s)
 if count!=1: p.error('No se encontró '+key)
qrcode.make(a.url).save(a.root/'share-qr.png');f.write_text(s,encoding='utf-8');print('Enlace y QR local configurados. Actualizá la versión si la app ya está publicada.')
