import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { API_URL } from './constant'

export const LOCALES = ['en', 'zh-CN', 'ja', 'hi', 'id', 'es', 'ru'] as const
export type Locale = (typeof LOCALES)[number]

export const LANGUAGE_NAMES: Record<Locale, string> = {
  en: 'English',
  'zh-CN': '简体中文',
  ja: '日本語',
  hi: 'हिन्दी',
  id: 'Bahasa Indonesia',
  es: 'Español',
  ru: 'Русский',
}

const enNavigation = {
  tools: 'Tools',
  learn: 'Learn',
  courses: 'Courses',
  session: 'Session',
  history: 'Chat history',
  memory: 'Memory',
  refresh: 'Refresh',
  loading: 'Loading',
  about: 'About',
  clearApiKey: 'Clear API key',
  signOut: 'Sign out',
  language: 'Language',
  removeApiKey: 'Remove your API key from this browser? You will need to enter it again to keep using Nevatal.',
  clear: 'Clear',
  loadingSavedChat: 'Loading saved chat...',
  savedChatNotFound: 'This saved chat could not be found.',
  deleting: 'Deleting...',
  deleteSavedChat: 'Delete saved chat',
  tryAgain: 'Try again',
  exchangeNoMessages: 'This exchange has no messages.',
  savedChatDescription: 'Choose Reply on an answer to respond. Use Remember to include a message in future replies here.',
  memoryHistoryTitle: 'Memory & history',
  rememberedMessages: 'Remembered messages',
  clearBrowserChats: 'Clear browser chats',
  savedHistory: 'Saved history',
  deleteAllSavedHistory: 'Delete all saved history',
  noBrowserChats: 'No browser chats yet.',
  fullMessage: 'Full message',
  you: 'You',
  ai: 'AI',
  remember: 'Remember',
  clearBrowserChat: 'Clear browser chat',
  send: 'Send',
  cancel: 'Cancel',
  reply: 'Reply',
  rememberMessage: 'Remember',
  forgetMessage: 'Forget',
  placeholder: 'Enter text...',
  generating: 'Generating...',
  chooseReply: 'Choose Reply on an answer to respond...',
  writeReply: 'Write your reply...',
  paste: 'Paste',
  download: 'Download',
  copy: 'Copy',
  copied: 'Copied',
  result: 'Result',
  input: 'Input',
  words: 'words',
  characters: 'characters',
  submit: 'Submit',
  rememberCount: 'remembered message',
  rememberingHelp: 'Replies use the selected exchange.',
  forgetAll: 'Forget all',
  replyingToAI: 'Replying to AI',
  thinking: 'Thinking...',
  sendReply: 'Send reply',
  enterToSend: 'Enter to send, Shift+Enter for a new line.',
  rememberContextHelp: 'New messages use only remembered context.',
  earlierMessage: 'an earlier message',
  clearChat: 'Clear chat',
  askAnything: 'Ask anything...',
  askMeAnything: 'Ask me anything',
  askAnythingDescription: 'Questions, ideas, drafts, explanations — start typing below.',
}

const translations: Record<Locale, typeof enNavigation> = {
  en: enNavigation,
  'zh-CN': { ...enNavigation, tools: '工具', learn: '学习', courses: '课程', session: '会话', history: '聊天记录', memory: '记忆', refresh: '刷新', loading: '加载中', about: '关于', clearApiKey: '清除 API 密钥', signOut: '退出', language: '语言', removeApiKey: '要从此浏览器移除 API 密钥吗？继续使用 Nevatal 时需要重新输入。', clear: '清除', loadingSavedChat: '正在加载已保存聊天...', savedChatNotFound: '无法找到此已保存聊天。', deleting: '正在删除...', deleteSavedChat: '删除已保存聊天', tryAgain: '重试', exchangeNoMessages: '此对话没有消息。', savedChatDescription: '选择回答上的“回复”进行回应；使用“记住”将消息纳入后续回复。', memoryHistoryTitle: '记忆与历史', rememberedMessages: '已记住的消息', clearBrowserChats: '清除浏览器聊天', savedHistory: '已保存历史', deleteAllSavedHistory: '删除全部保存的历史', noBrowserChats: '此浏览器中暂无聊天。', fullMessage: '完整消息', you: '你', ai: 'AI', remember: '记住', forgetAll: '取消记住的消息', clearBrowserChat: '清除浏览器聊天', send: '发送', cancel: '取消', reply: '回复', rememberMessage: '记住', forgetMessage: '忘记', placeholder: '请输入文本...', generating: '正在生成...', chooseReply: '选择回答上的“回复”后再回应...', writeReply: '写下回复...' },
  ja: { ...enNavigation, tools: 'ツール', learn: '学習', courses: 'コース', session: 'セッション', history: 'チャット履歴', memory: 'メモリ', refresh: '更新', loading: '読み込み中', about: '紹介', clearApiKey: 'APIキーを削除', signOut: 'サインアウト', language: '言語', removeApiKey: 'このブラウザからAPIキーを削除しますか？Nevatalを続けるには再入力が必要です。', clear: 'クリア', loadingSavedChat: '保存済みチャットを読み込み中...', savedChatNotFound: '保存済みチャットが見つかりません。', deleting: '削除中...', deleteSavedChat: '保存済みチャットを削除', tryAgain: '再試行', exchangeNoMessages: 'このやり取りにはメッセージがありません。', savedChatDescription: '回答で「返信」を選択すると返信できます。「記憶」を使うと今後の返信にメッセージを含めます。', memoryHistoryTitle: 'メモリと履歴', rememberedMessages: '記憶したメッセージ', clearBrowserChats: 'ブラウザのチャットをクリア', savedHistory: '保存済み履歴', deleteAllSavedHistory: '保存済み履歴をすべて削除', noBrowserChats: 'ブラウザにチャットはありません。', fullMessage: 'メッセージ全文', you: 'あなた', ai: 'AI', remember: '記憶', forgetAll: '記憶したメッセージを解除', clearBrowserChat: 'ブラウザのチャットをクリア', send: '送信', cancel: 'キャンセル', reply: '返信', rememberMessage: '記憶', forgetMessage: '忘れる', placeholder: 'テキストを入力...', generating: '生成中...', chooseReply: '回答で「返信」を選択してから返信してください...', writeReply: '返信を書く...' },
  hi: { ...enNavigation, tools: 'टूल', learn: 'सीखें', courses: 'पाठ्यक्रम', session: 'सत्र', history: 'चैट इतिहास', memory: 'मेमोरी', refresh: 'रीफ्रेश', loading: 'लोड हो रहा है', about: 'परिचय', clearApiKey: 'API कुंजी हटाएँ', signOut: 'साइन आउट', language: 'भाषा', removeApiKey: 'क्या आप इस ब्राउज़र से अपनी API कुंजी हटाना चाहते हैं? Nevatal उपयोग जारी रखने के लिए उसे फिर से दर्ज करें।', clear: 'साफ़ करें', loadingSavedChat: 'सहेजी गई चैट लोड हो रही है...', savedChatNotFound: 'यह सहेजी गई चैट नहीं मिली।', deleting: 'हटाया जा रहा है...', deleteSavedChat: 'सहेजी गई चैट हटाएँ', tryAgain: 'फिर कोशिश करें', exchangeNoMessages: 'इस बातचीत में कोई संदेश नहीं है।', savedChatDescription: 'जवाब देने के लिए किसी उत्तर पर Reply चुनें। भविष्य के जवाबों में संदेश शामिल करने के लिए Remember चुनें।', memoryHistoryTitle: 'मेमोरी और इतिहास', rememberedMessages: 'याद किए गए संदेश', clearBrowserChats: 'ब्राउज़र चैट साफ़ करें', savedHistory: 'सहेजा गया इतिहास', deleteAllSavedHistory: 'सारा सहेजा इतिहास हटाएँ', noBrowserChats: 'अभी ब्राउज़र में कोई चैट नहीं है।', fullMessage: 'पूरा संदेश', you: 'आप', ai: 'AI', remember: 'याद रखें', forgetAll: 'याद किए संदेश हटाएँ', clearBrowserChat: 'ब्राउज़र चैट साफ़ करें', send: 'भेजें', cancel: 'रद्द करें', reply: 'उत्तर दें', rememberMessage: 'याद रखें', forgetMessage: 'भूल जाएँ', placeholder: 'टेक्स्ट लिखें...', generating: 'बनाया जा रहा है...', chooseReply: 'जवाब देने के लिए किसी उत्तर पर Reply चुनें...', writeReply: 'अपना उत्तर लिखें...' },
  id: { ...enNavigation, tools: 'Alat', learn: 'Belajar', courses: 'Kursus', session: 'Sesi', history: 'Riwayat obrolan', memory: 'Memori', refresh: 'Perbarui', loading: 'Memuat', about: 'Tentang', clearApiKey: 'Hapus kunci API', signOut: 'Keluar', language: 'Bahasa', removeApiKey: 'Hapus kunci API dari browser ini? Anda perlu memasukkannya lagi untuk terus menggunakan Nevatal.', clear: 'Hapus', loadingSavedChat: 'Memuat obrolan tersimpan...', savedChatNotFound: 'Obrolan tersimpan ini tidak ditemukan.', deleting: 'Menghapus...', deleteSavedChat: 'Hapus obrolan tersimpan', tryAgain: 'Coba lagi', exchangeNoMessages: 'Percakapan ini tidak memiliki pesan.', savedChatDescription: 'Pilih Balas pada jawaban untuk menanggapi. Gunakan Ingat untuk menyertakan pesan dalam balasan berikutnya.', memoryHistoryTitle: 'Memori & riwayat', rememberedMessages: 'Pesan yang diingat', clearBrowserChats: 'Hapus obrolan browser', savedHistory: 'Riwayat tersimpan', deleteAllSavedHistory: 'Hapus semua riwayat tersimpan', noBrowserChats: 'Belum ada obrolan di browser.', fullMessage: 'Pesan lengkap', you: 'Anda', ai: 'AI', remember: 'Ingat', forgetAll: 'Lupakan pesan yang diingat', clearBrowserChat: 'Hapus obrolan browser', send: 'Kirim', cancel: 'Batal', reply: 'Balas', rememberMessage: 'Ingat', forgetMessage: 'Lupakan', placeholder: 'Masukkan teks...', generating: 'Menghasilkan...', chooseReply: 'Pilih Balas pada jawaban untuk menanggapi...', writeReply: 'Tulis balasan Anda...' },
  es: { ...enNavigation, tools: 'Herramientas', learn: 'Aprender', courses: 'Cursos', session: 'Sesión', history: 'Historial de chat', memory: 'Memoria', refresh: 'Actualizar', loading: 'Cargando', about: 'Acerca de', clearApiKey: 'Eliminar clave API', signOut: 'Cerrar sesión', language: 'Idioma', removeApiKey: '¿Eliminar la clave API de este navegador? Tendrás que introducirla de nuevo para seguir usando Nevatal.', clear: 'Borrar', loadingSavedChat: 'Cargando el chat guardado...', savedChatNotFound: 'No se encontró este chat guardado.', deleting: 'Eliminando...', deleteSavedChat: 'Eliminar chat guardado', tryAgain: 'Intentar de nuevo', exchangeNoMessages: 'Este intercambio no tiene mensajes.', savedChatDescription: 'Elige Responder en una respuesta para continuar. Usa Recordar para incluir el mensaje en futuras respuestas.', memoryHistoryTitle: 'Memoria e historial', rememberedMessages: 'Mensajes recordados', clearBrowserChats: 'Borrar chats del navegador', savedHistory: 'Historial guardado', deleteAllSavedHistory: 'Eliminar todo el historial guardado', noBrowserChats: 'Aún no hay chats en el navegador.', fullMessage: 'Mensaje completo', you: 'Tú', ai: 'IA', remember: 'Recordar', forgetAll: 'Olvidar mensajes recordados', clearBrowserChat: 'Borrar chat del navegador', send: 'Enviar', cancel: 'Cancelar', reply: 'Responder', rememberMessage: 'Recordar', forgetMessage: 'Olvidar', placeholder: 'Introduce texto...', generating: 'Generando...', chooseReply: 'Elige Responder en una respuesta...', writeReply: 'Escribe tu respuesta...' },
  ru: { ...enNavigation, tools: 'Инструменты', learn: 'Обучение', courses: 'Курсы', session: 'Сессия', history: 'История чата', memory: 'Память', refresh: 'Обновить', loading: 'Загрузка', about: 'О проекте', clearApiKey: 'Удалить ключ API', signOut: 'Выйти', language: 'Язык', removeApiKey: 'Удалить ключ API из этого браузера? Для продолжения работы с Nevatal потребуется снова ввести ключ.', clear: 'Очистить', loadingSavedChat: 'Загрузка сохранённого чата...', savedChatNotFound: 'Этот сохранённый чат не найден.', deleting: 'Удаление...', deleteSavedChat: 'Удалить сохранённый чат', tryAgain: 'Повторить', exchangeNoMessages: 'В этой беседе нет сообщений.', savedChatDescription: 'Выберите «Ответить» на ответ для продолжения. «Запомнить» включит сообщение в будущие ответы.', memoryHistoryTitle: 'Память и история', rememberedMessages: 'Запомненные сообщения', clearBrowserChats: 'Очистить чаты браузера', savedHistory: 'Сохранённая история', deleteAllSavedHistory: 'Удалить всю сохранённую историю', noBrowserChats: 'В браузере пока нет чатов.', fullMessage: 'Полное сообщение', you: 'Вы', ai: 'ИИ', remember: 'Запомнить', forgetAll: 'Забыть запомненные сообщения', clearBrowserChat: 'Очистить чат браузера', send: 'Отправить', cancel: 'Отмена', reply: 'Ответить', rememberMessage: 'Запомнить', forgetMessage: 'Забыть', placeholder: 'Введите текст...', generating: 'Создание...', chooseReply: 'Выберите «Ответить» на ответ...', writeReply: 'Введите ответ...' },
}

const toolNamesEn = {
  prompt: 'Prompt',
  explainer: 'Explainer',
  writer: 'Writer',
  rewriter: 'Rewriter',
  proofreader: 'Proofreader',
  summarizer: 'Summarizer',
  copywriting: 'Copywriting',
  emailBuilder: 'Email Builder',
  socialCaption: 'Social Caption',
  ideas: 'Idea Generator',
  translator: 'Translator',
  sentiment: 'Sentiment Analysis',
  documentAi: 'Document AI',
  imageGeneration: 'Image Generation',
  dataAnalysis: 'Data Analysis',
  dataFormatter: 'Data Formatter',
  batch: 'Batch Runner',
  memory: 'Memory & history',
  usage: 'Usage & keys',
  savedChat: 'Saved chat',
  courses: 'Courses',
  ask: 'Ask & explain',
  write: 'Write & edit',
  business: 'Business',
  language: 'Language & analysis',
  documents: 'Documents & media',
  data: 'Data & bulk',
}

export const TOOL_NAME_KEYS: Record<string, keyof typeof toolNamesEn> = {
  '/prompt': 'prompt',
  '/explainer': 'explainer',
  '/writer': 'writer',
  '/rewriter': 'rewriter',
  '/proofreader': 'proofreader',
  '/summarizer': 'summarizer',
  '/copywriting': 'copywriting',
  '/email-builder': 'emailBuilder',
  '/social-caption': 'socialCaption',
  '/ideas': 'ideas',
  '/translator': 'translator',
  '/sentiment': 'sentiment',
  '/document-ai': 'documentAi',
  '/image-generation': 'imageGeneration',
  '/data-analysis': 'dataAnalysis',
  '/data-formatter': 'dataFormatter',
  '/batch': 'batch',
  '/memory': 'memory',
  '/usage': 'usage',
  '/courses': 'courses',
}

const toolNames: Record<Locale, typeof toolNamesEn> = {
  en: toolNamesEn,
  'zh-CN': { prompt: '提示词', explainer: '解释器', writer: '写作助手', rewriter: '改写助手', proofreader: '校对助手', summarizer: '摘要助手', copywriting: '文案撰写', emailBuilder: '邮件生成器', socialCaption: '社交媒体文案', ideas: '创意生成器', translator: '翻译', sentiment: '情感分析', documentAi: '文档 AI', imageGeneration: '图像生成', dataAnalysis: '数据分析', dataFormatter: '数据格式化', batch: '批量运行', memory: '记忆与历史', usage: '用量与密钥', savedChat: '已保存聊天', courses: '课程', ask: '提问与解释', write: '写作与编辑', business: '商务', language: '语言与分析', documents: '文档与媒体', data: '数据与批量' },
  ja: { prompt: 'プロンプト', explainer: '説明', writer: 'ライター', rewriter: 'リライト', proofreader: '校正', summarizer: '要約', copywriting: 'コピーライティング', emailBuilder: 'メール作成', socialCaption: 'ソーシャルキャプション', ideas: 'アイデア生成', translator: '翻訳', sentiment: '感情分析', documentAi: 'ドキュメントAI', imageGeneration: '画像生成', dataAnalysis: 'データ分析', dataFormatter: 'データ整形', batch: '一括実行', memory: 'メモリと履歴', usage: '利用状況とキー', savedChat: '保存済みチャット', courses: 'コース', ask: '質問と説明', write: '執筆と編集', business: 'ビジネス', language: '言語と分析', documents: 'ドキュメントとメディア', data: 'データと一括処理' },
  hi: { prompt: 'प्रॉम्प्ट', explainer: 'व्याख्याकार', writer: 'लेखक', rewriter: 'पुनर्लेखन', proofreader: 'प्रूफ़रीडर', summarizer: 'सारांश', copywriting: 'कॉपीराइटिंग', emailBuilder: 'ईमेल निर्माता', socialCaption: 'सोशल कैप्शन', ideas: 'आइडिया जनरेटर', translator: 'अनुवादक', sentiment: 'भावना विश्लेषण', documentAi: 'डॉक्यूमेंट AI', imageGeneration: 'छवि निर्माण', dataAnalysis: 'डेटा विश्लेषण', dataFormatter: 'डेटा फॉर्मेटर', batch: 'बैच रनर', memory: 'मेमोरी और इतिहास', usage: 'उपयोग और कुंजियाँ', savedChat: 'सहेजी गई चैट', courses: 'पाठ्यक्रम', ask: 'प्रश्न और व्याख्या', write: 'लेखन और संपादन', business: 'व्यवसाय', language: 'भाषा और विश्लेषण', documents: 'दस्तावेज़ और मीडिया', data: 'डेटा और बल्क रन' },
  id: { prompt: 'Prompt', explainer: 'Penjelas', writer: 'Penulis', rewriter: 'Penulis Ulang', proofreader: 'Pemeriksa Tata Bahasa', summarizer: 'Peringkas', copywriting: 'Penulisan Pemasaran', emailBuilder: 'Penyusun Email', socialCaption: 'Keterangan Sosial', ideas: 'Pembuat Ide', translator: 'Penerjemah', sentiment: 'Analisis Sentimen', documentAi: 'Document AI', imageGeneration: 'Pembuatan Gambar', dataAnalysis: 'Analisis Data', dataFormatter: 'Pemformat Data', batch: 'Pelaksana Batch', memory: 'Memori & riwayat', usage: 'Pemakaian & kunci', savedChat: 'Obrolan tersimpan', courses: 'Kursus', ask: 'Tanya & jelaskan', write: 'Tulis & edit', business: 'Bisnis', language: 'Bahasa & analisis', documents: 'Dokumen & media', data: 'Data & batch' },
  es: { prompt: 'Prompt', explainer: 'Explicador', writer: 'Redactor', rewriter: 'Reescritor', proofreader: 'Corrector', summarizer: 'Resumen', copywriting: 'Redacción publicitaria', emailBuilder: 'Creador de correos', socialCaption: 'Texto para redes', ideas: 'Generador de ideas', translator: 'Traductor', sentiment: 'Análisis de sentimiento', documentAi: 'Document AI', imageGeneration: 'Generación de imágenes', dataAnalysis: 'Análisis de datos', dataFormatter: 'Formateador de datos', batch: 'Ejecutor por lotes', memory: 'Memoria e historial', usage: 'Uso y claves', savedChat: 'Chat guardado', courses: 'Cursos', ask: 'Preguntar y explicar', write: 'Redactar y editar', business: 'Negocios', language: 'Idioma y análisis', documents: 'Documentos y multimedia', data: 'Datos y lotes' },
  ru: { prompt: 'Запрос', explainer: 'Объяснение', writer: 'Писатель', rewriter: 'Редактор текста', proofreader: 'Корректор', summarizer: 'Суммаризатор', copywriting: 'Копирайтинг', emailBuilder: 'Конструктор писем', socialCaption: 'Текст для соцсетей', ideas: 'Генератор идей', translator: 'Переводчик', sentiment: 'Анализ тональности', documentAi: 'Document AI', imageGeneration: 'Генерация изображений', dataAnalysis: 'Анализ данных', dataFormatter: 'Форматирование данных', batch: 'Пакетный запуск', memory: 'Память и история', usage: 'Расходы и ключи', savedChat: 'Сохранённый чат', courses: 'Курсы', ask: 'Вопросы и объяснения', write: 'Создание и редактирование', business: 'Бизнес', language: 'Язык и анализ', documents: 'Документы и медиа', data: 'Данные и пакетная обработка' },
}

export const resolveLocale = (language: string | undefined): Locale => {
  if (!language) return 'en'
  const normalized = language.trim().replace('_', '-').toLowerCase()
  if (normalized === 'zh' || normalized.startsWith('zh-')) return 'zh-CN'
  const exact = LOCALES.find((locale) => locale.toLowerCase() === normalized)
  if (exact) return exact
  return LOCALES.find((locale) => locale.toLowerCase() === normalized.split('-')[0]) ?? 'en'
}

const storedLocale =
  typeof window !== 'undefined' && typeof window.localStorage?.getItem === 'function'
    ? window.localStorage.getItem('nevatal_hub_language')
    : null
const browserLocale =
  typeof navigator !== 'undefined' ? (navigator.languages?.[0] ?? navigator.language) : undefined
const initial = resolveLocale(storedLocale ?? browserLocale)

void i18n.use(initReactI18next).init({
  lng: initial,
  fallbackLng: 'en',
  supportedLngs: [...LOCALES],
  resources: Object.fromEntries(LOCALES.map((locale) => [
    locale,
    { common: translations[locale], tools: toolNames[locale] },
  ])),
  defaultNS: 'common',
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
})

export const changeLocale = async (locale: Locale) => {
  await i18n.changeLanguage(locale)
  if (typeof document !== 'undefined') document.documentElement.lang = locale
  if (typeof window !== 'undefined') {
    window.localStorage?.setItem('nevatal_hub_language', locale)
    try {
      if (typeof window.fetch !== 'function') return
      await window.fetch(`${API_URL}/locale/`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', 'X-Nevatal-Locale': locale },
        body: JSON.stringify({ locale }),
      })
    } catch {
      // Local preference still works without a reachable backend.
    }
  }
}

export default i18n
