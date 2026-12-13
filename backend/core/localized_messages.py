"""Small native-language API messages keyed by stable English source IDs."""

MESSAGES = {
    "unsupported_locale": {
        "en": "Unsupported locale.",
        "zh-cn": "不支持的语言。",
        "ja": "サポートされていない言語です。",
        "hi": "भाषा समर्थित नहीं है।",
        "id": "Bahasa tidak didukung.",
        "es": "Idioma no compatible.",
        "ru": "Язык не поддерживается.",
    },
    "authorization_required": {
        "en": "Authorization header is required.",
        "zh-cn": "需要授权请求头。",
        "ja": "認証ヘッダーが必要です。",
        "hi": "Authorization हेडर आवश्यक है।",
        "id": "Header otorisasi diperlukan.",
        "es": "Se requiere el encabezado de autorización.",
        "ru": "Требуется заголовок авторизации.",
    },
    "saved_exchange_missing": {
        "en": "This saved exchange is no longer available.",
        "zh-cn": "此保存的对话已不可用。",
        "ja": "保存済みのやり取りは利用できなくなりました。",
        "hi": "यह सहेजी गई बातचीत अब उपलब्ध नहीं है।",
        "id": "Percakapan tersimpan ini tidak lagi tersedia.",
        "es": "Este intercambio guardado ya no está disponible.",
        "ru": "Эта сохранённая беседа больше недоступна.",
    },
    "reply_required": {
        "en": "A reply is required.",
        "zh-cn": "请输入回复。",
        "ja": "返信が必要です。",
        "hi": "उत्तर आवश्यक है।",
        "id": "Balasan wajib diisi.",
        "es": "Se requiere una respuesta.",
        "ru": "Необходимо указать ответ.",
    },
    "reply_failed": {
        "en": "Could not generate the reply. Please try again.",
        "zh-cn": "无法生成回复，请重试。",
        "ja": "返信を生成できませんでした。もう一度お試しください。",
        "hi": "उत्तर तैयार नहीं किया जा सका। कृपया फिर कोशिश करें।",
        "id": "Balasan tidak dapat dibuat. Silakan coba lagi.",
        "es": "No se pudo generar la respuesta. Inténtalo de nuevo.",
        "ru": "Не удалось создать ответ. Повторите попытку.",
    },
}


def localized_message(request, message_id):
    locale = getattr(request, "NEVATAL_LOCALE", "en").lower().replace("_", "-")
    messages = MESSAGES.get(message_id, {})
    return messages.get(locale, messages.get("en", message_id))
