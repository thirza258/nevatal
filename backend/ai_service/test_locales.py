from ai_service.ai_service import locale_output_directive


def test_locale_output_directives():
    assert locale_output_directive("zh-CN").startswith("请")
    assert locale_output_directive("ja").startswith("回答")
    assert locale_output_directive("hi").startswith("उत्तर")
    assert locale_output_directive("id").startswith("Jawab")
    assert locale_output_directive("es").startswith("Responde")
    assert locale_output_directive("ru").startswith("Всегда")
    assert locale_output_directive("unknown") == "Respond in English."
