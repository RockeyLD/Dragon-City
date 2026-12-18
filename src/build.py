import re, os
base = os.path.dirname(os.path.abspath(__file__))
def rd(p): return open(os.path.join(base,p), encoding='utf-8').read()

page = rd('page.html')
banner = rd('banner.txt')
three = rd('three.min.js')
app = rd('app.js')
drag = rd('dragon_b64.txt').strip()
meta = rd('dragon_meta.json').strip()
b64 = rd('dragon.b64').strip()
cat_meta = rd('cat_meta.json').strip()
cat_b64 = rd('cat.b64').strip()

img = re.search(r'<image[^>]*/?>', banner).group(0)
logo = ('<symbol id="ldLogo" viewBox="0 0 103.0466 26.80559" '
        'preserveAspectRatio="xMidYMid meet">%s</symbol>' % img)
page = page.replace('<!--LOGO-->', logo)

page = page.replace('<script src="THREE_PLACEHOLDER"></script>',
                    '<script>%s</script>' % three)
page = page.replace('<script src="ASSET_PLACEHOLDER"></script>',
                    '<script>const DRAGON_PACK={meta:%s,b64:"%s"};const CAT_PACK={meta:%s,b64:"%s"};</script>' % (meta, b64, cat_meta, cat_b64))
page = page.replace('<script src="APP_PLACEHOLDER"></script>',
                    '<script>const DRAGON_B64="%s";\n%s</script>' % (drag, app))

out = os.path.join(base, 'build.html')
open(out,'w',encoding='utf-8').write(page)
print('built', out, len(page), 'bytes')
