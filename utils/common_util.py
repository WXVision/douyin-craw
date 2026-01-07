import os
from loguru import logger
from dotenv import load_dotenv

dy_auth = None
dy_live_auth = None


def validate_cookie(auth, cookie_type: str = "爬虫") -> dict:
    """
    验证 Cookie 是否有效
    :param auth: DouyinAuth 对象
    :param cookie_type: Cookie 类型描述（用于日志输出）
    :return: {"valid": bool, "message": str, "uid": int|None}
    """
    from dy_apis.douyin_api import DouyinAPI
    
    try:
        uid = DouyinAPI.get_my_uid(auth)
        logger.success(f"✅ {cookie_type} Cookie 验证成功，用户ID: {uid}")
        return {"valid": True, "message": "Cookie 有效", "uid": uid}
    except KeyError:
        logger.error(f"❌ {cookie_type} Cookie 无效或已过期，请重新获取！")
        return {"valid": False, "message": "Cookie 无效或已过期", "uid": None}
    except Exception as e:
        logger.error(f"❌ {cookie_type} Cookie 验证失败: {str(e)}")
        return {"valid": False, "message": f"验证失败: {str(e)}", "uid": None}


def load_env():
    global dy_auth, dy_live_auth
    load_dotenv()
    cookies_dy = os.getenv('DY_COOKIES')
    cookies_live = os.getenv('DY_LIVE_COOKIES')
    from builder.auth import DouyinAuth
    dy_auth = DouyinAuth()
    dy_auth.perepare_auth(cookies_dy, "", "")
    dy_live_auth = DouyinAuth()
    dy_live_auth.perepare_auth(cookies_live, "", "")
    return dy_auth


def init():
    media_base_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '../datas/media_datas'))
    excel_base_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '../datas/excel_datas'))
    for base_path in [media_base_path, excel_base_path]:
        if not os.path.exists(base_path):
            os.makedirs(base_path)
    cookies = load_env()
    
    # 验证 Cookie 有效性
    logger.info("正在验证 Cookie 有效性...")
    result = validate_cookie(cookies, "抖音爬虫")
    if not result["valid"]:
        logger.warning("Cookie 无效，程序可能无法正常运行。请更新 .env 文件中的 DY_COOKIES。")
    
    base_path = {
        'media': media_base_path,
        'excel': excel_base_path,
    }
    return cookies, base_path
