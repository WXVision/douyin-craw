import builtins
builtins.long = int
from utils.dy_util import generate_a_bogus
import execjs

try:
    print(f"ExecJS runtime: {execjs.get().name}")
    query = "aweme_id=7445533736877264178&device_platform=webapp&aid=6383"
    ab = generate_a_bogus(query)
    print(f"Generated a_bogus: {ab}")
    if not ab:
        print("Failed to generate a_bogus (empty result)")
except Exception as e:
    print(f"Error testing a_bogus: {e}")
