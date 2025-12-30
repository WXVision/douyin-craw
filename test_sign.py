import execjs
import os

basedir = os.path.abspath('.')
node_modules = os.path.join(basedir, 'node_modules')
sign_path = os.path.join(basedir, 'static', 'dy_live_sign.js')

with open(sign_path, 'r', encoding='utf-8') as f:
    sign_code = f.read()

try:
    sign_js = execjs.compile(sign_code, cwd=node_modules)
    print("Compilation successful")
    res = sign_js.call('sign', '53600717060', '75787308907')
    print(f"Result: {res}")
except Exception as e:
    print(f"Error: {e}")
