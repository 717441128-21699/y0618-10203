import type {
  LanguageCode,
  GlossaryEntry,
  CorrectionRecord,
} from '../../shared/types'
import store from '../store.js'

type TranslationDict = Record<string, Record<LanguageCode, string>>

const translationDictionary: TranslationDict = {
  你好: { zh: '你好', en: 'Hello', ja: 'こんにちは', ko: '안녕하세요', es: 'Hola', fr: 'Bonjour', de: 'Hallo', ru: 'Привет', ar: 'مرحبا', pt: 'Olá' },
  您好: { zh: '您好', en: 'Hello', ja: 'こんにちは', ko: '안녕하세요', es: 'Hola', fr: 'Bonjour', de: 'Guten Tag', ru: 'Здравствуйте', ar: 'مرحبا', pt: 'Olá' },
  谢谢: { zh: '谢谢', en: 'Thank you', ja: 'ありがとう', ko: '감사합니다', es: 'Gracias', fr: 'Merci', de: 'Danke', ru: 'Спасибо', ar: 'شكرا', pt: 'Obrigado' },
  感谢: { zh: '感谢', en: 'Thanks', ja: '感謝', ko: '감사합니다', es: 'Gracias', fr: 'Merci', de: 'Danke', ru: 'Спасибо', ar: 'شكرا', pt: 'Obrigado' },
  再见: { zh: '再见', en: 'Goodbye', ja: 'さようなら', ko: '안녕히 가세요', es: 'Adiós', fr: 'Au revoir', de: 'Auf Wiedersehen', ru: 'До свидания', ar: 'وداعا', pt: 'Adeus' },
  请问: { zh: '请问', en: 'Excuse me', ja: 'すみません', ko: '실례합니다', es: 'Disculpe', fr: 'Excusez-moi', de: 'Entschuldigung', ru: 'Простите', ar: 'عفوا', pt: 'Com licença' },
  问题: { zh: '问题', en: 'Question', ja: '質問', ko: '질문', es: 'Pregunta', fr: 'Question', de: 'Frage', ru: 'Вопрос', ar: 'سؤال', pt: 'Pergunta' },
  帮助: { zh: '帮助', en: 'Help', ja: 'ヘルプ', ko: '도움', es: 'Ayuda', fr: 'Aide', de: 'Hilfe', ru: 'Помощь', ar: 'مساعدة', pt: 'Ajuda' },
  支持: { zh: '支持', en: 'Support', ja: 'サポート', ko: '지원', es: 'Soporte', fr: 'Support', de: 'Support', ru: 'Поддержка', ar: 'دعم', pt: 'Suporte' },
  订单: { zh: '订单', en: 'Order', ja: '注文', ko: '주문', es: 'Pedido', fr: 'Commande', de: 'Bestellung', ru: 'Заказ', ar: 'طلب', pt: 'Pedido' },
  产品: { zh: '产品', en: 'Product', ja: '製品', ko: '제품', es: 'Producto', fr: 'Produit', de: 'Produkt', ru: 'Продукт', ar: 'منتج', pt: 'Produto' },
  服务: { zh: '服务', en: 'Service', ja: 'サービス', ko: '서비스', es: 'Servicio', fr: 'Service', de: 'Service', ru: 'Сервис', ar: 'خدمة', pt: 'Serviço' },
  价格: { zh: '价格', en: 'Price', ja: '価格', ko: '가격', es: 'Precio', fr: 'Prix', de: 'Preis', ru: 'Цена', ar: 'سعر', pt: 'Preço' },
  费用: { zh: '费用', en: 'Fee', ja: '料金', ko: '비용', es: 'Tarifa', fr: 'Frais', de: 'Gebühr', ru: 'Стоимость', ar: 'رسوم', pt: 'Taxa' },
  支付: { zh: '支付', en: 'Payment', ja: '支払い', ko: '결제', es: 'Pago', fr: 'Paiement', de: 'Zahlung', ru: 'Оплата', ar: 'دفع', pt: 'Pagamento' },
  付款: { zh: '付款', en: 'Pay', ja: '支払う', ko: '지불', es: 'Pagar', fr: 'Payer', de: 'Bezahlen', ru: 'Платить', ar: 'يدفع', pt: 'Pagar' },
  退款: { zh: '退款', en: 'Refund', ja: '返金', ko: '환불', es: 'Reembolso', fr: 'Remboursement', de: 'Rückerstattung', ru: 'Возврат', ar: 'استرداد', pt: 'Reembolso' },
  发票: { zh: '发票', en: 'Invoice', ja: '請求書', ko: '송장', es: 'Factura', fr: 'Facture', de: 'Rechnung', ru: 'Счёт', ar: 'فاتورة', pt: 'Fatura' },
  账户: { zh: '账户', en: 'Account', ja: 'アカウント', ko: '계정', es: 'Cuenta', fr: 'Compte', de: 'Konto', ru: 'Аккаунт', ar: 'حساب', pt: 'Conta' },
  账号: { zh: '账号', en: 'Account', ja: 'アカウント', ko: '계정', es: 'Cuenta', fr: 'Compte', de: 'Konto', ru: 'Аккаунт', ar: 'حساب', pt: 'Conta' },
  密码: { zh: '密码', en: 'Password', ja: 'パスワード', ko: '비밀번호', es: 'Contraseña', fr: 'Mot de passe', de: 'Passwort', ru: 'Пароль', ar: 'كلمة المرور', pt: 'Senha' },
  登录: { zh: '登录', en: 'Login', ja: 'ログイン', ko: '로그인', es: 'Iniciar sesión', fr: 'Connexion', de: 'Anmelden', ru: 'Войти', ar: 'تسجيل الدخول', pt: 'Entrar' },
  注册: { zh: '注册', en: 'Register', ja: '登録', ko: '회원가입', es: 'Registrarse', fr: "S'inscrire", de: 'Registrieren', ru: 'Регистрация', ar: 'التسجيل', pt: 'Cadastrar' },
  用户: { zh: '用户', en: 'User', ja: 'ユーザー', ko: '사용자', es: 'Usuario', fr: 'Utilisateur', de: 'Benutzer', ru: 'Пользователь', ar: 'مستخدم', pt: 'Usuário' },
  客户: { zh: '客户', en: 'Customer', ja: '顧客', ko: '고객', es: 'Cliente', fr: 'Client', de: 'Kunde', ru: 'Клиент', ar: 'عميل', pt: 'Cliente' },
  消息: { zh: '消息', en: 'Message', ja: 'メッセージ', ko: '메시지', es: 'Mensaje', fr: 'Message', de: 'Nachricht', ru: 'Сообщение', ar: 'رسالة', pt: 'Mensagem' },
  信息: { zh: '信息', en: 'Information', ja: '情報', ko: '정보', es: 'Información', fr: 'Information', de: 'Information', ru: 'Информация', ar: 'معلومات', pt: 'Informação' },
  错误: { zh: '错误', en: 'Error', ja: 'エラー', ko: '오류', es: 'Error', fr: 'Erreur', de: 'Fehler', ru: 'Ошибка', ar: 'خطأ', pt: 'Erro' },
  成功: { zh: '成功', en: 'Success', ja: '成功', ko: '성공', es: 'Éxito', fr: 'Succès', de: 'Erfolg', ru: 'Успех', ar: 'نجاح', pt: 'Sucesso' },
  失败: { zh: '失败', en: 'Failed', ja: '失敗', ko: '실패', es: 'Fallido', fr: 'Échec', de: 'Fehlgeschlagen', ru: 'Неудача', ar: 'فشل', pt: 'Falha' },
  确认: { zh: '确认', en: 'Confirm', ja: '確認', ko: '확인', es: 'Confirmar', fr: 'Confirmer', de: 'Bestätigen', ru: 'Подтвердить', ar: 'تأكيد', pt: 'Confirmar' },
  取消: { zh: '取消', en: 'Cancel', ja: 'キャンセル', ko: '취소', es: 'Cancelar', fr: 'Annuler', de: 'Abbrechen', ru: 'Отменить', ar: 'إلغاء', pt: 'Cancelar' },
  提交: { zh: '提交', en: 'Submit', ja: '送信', ko: '제출', es: 'Enviar', fr: 'Soumettre', de: 'Senden', ru: 'Отправить', ar: 'إرسال', pt: 'Enviar' },
  发送: { zh: '发送', en: 'Send', ja: '送信', ko: '보내기', es: 'Enviar', fr: 'Envoyer', de: 'Senden', ru: 'Отправить', ar: 'إرسال', pt: 'Enviar' },
  下载: { zh: '下载', en: 'Download', ja: 'ダウンロード', ko: '다운로드', es: 'Descargar', fr: 'Télécharger', de: 'Herunterladen', ru: 'Скачать', ar: 'تحميل', pt: 'Baixar' },
  上传: { zh: '上传', en: 'Upload', ja: 'アップロード', ko: '업로드', es: 'Subir', fr: 'Téléverser', de: 'Hochladen', ru: 'Загрузить', ar: 'رفع', pt: 'Carregar' },
  更新: { zh: '更新', en: 'Update', ja: '更新', ko: '업데이트', es: 'Actualizar', fr: 'Mettre à jour', de: 'Aktualisieren', ru: 'Обновить', ar: 'تحديث', pt: 'Atualizar' },
  删除: { zh: '删除', en: 'Delete', ja: '削除', ko: '삭제', es: 'Eliminar', fr: 'Supprimer', de: 'Löschen', ru: 'Удалить', ar: 'حذف', pt: 'Excluir' },
  修改: { zh: '修改', en: 'Edit', ja: '編集', ko: '수정', es: 'Editar', fr: 'Modifier', de: 'Bearbeiten', ru: 'Редактировать', ar: 'تعديل', pt: 'Editar' },
  编辑: { zh: '编辑', en: 'Edit', ja: '編集', ko: '편집', es: 'Editar', fr: 'Modifier', de: 'Bearbeiten', ru: 'Редактировать', ar: 'تعديل', pt: 'Editar' },
  保存: { zh: '保存', en: 'Save', ja: '保存', ko: '저장', es: 'Guardar', fr: 'Enregistrer', de: 'Speichern', ru: 'Сохранить', ar: 'حفظ', pt: 'Salvar' },
  搜索: { zh: '搜索', en: 'Search', ja: '検索', ko: '검색', es: 'Buscar', fr: 'Rechercher', de: 'Suchen', ru: 'Поиск', ar: 'بحث', pt: 'Pesquisar' },
  查询: { zh: '查询', en: 'Query', ja: 'クエリ', ko: '조회', es: 'Consultar', fr: 'Requête', de: 'Abfrage', ru: 'Запрос', ar: 'استعلام', pt: 'Consultar' },
  列表: { zh: '列表', en: 'List', ja: 'リスト', ko: '목록', es: 'Lista', fr: 'Liste', de: 'Liste', ru: 'Список', ar: 'قائمة', pt: 'Lista' },
  详情: { zh: '详情', en: 'Details', ja: '詳細', ko: '상세', es: 'Detalles', fr: 'Détails', de: 'Details', ru: 'Детали', ar: 'تفاصيل', pt: 'Detalhes' },
  状态: { zh: '状态', en: 'Status', ja: 'ステータス', ko: '상태', es: 'Estado', fr: 'Statut', de: 'Status', ru: 'Статус', ar: 'حالة', pt: 'Status' },
  时间: { zh: '时间', en: 'Time', ja: '時間', ko: '시간', es: 'Tiempo', fr: 'Temps', de: 'Zeit', ru: 'Время', ar: 'وقت', pt: 'Tempo' },
  日期: { zh: '日期', en: 'Date', ja: '日付', ko: '날짜', es: 'Fecha', fr: 'Date', de: 'Datum', ru: 'Дата', ar: 'تاريخ', pt: 'Data' },
  地址: { zh: '地址', en: 'Address', ja: '住所', ko: '주소', es: 'Dirección', fr: 'Adresse', de: 'Adresse', ru: 'Адрес', ar: 'عنوان', pt: 'Endereço' },
  联系: { zh: '联系', en: 'Contact', ja: '連絡', ko: '연락', es: 'Contacto', fr: 'Contact', de: 'Kontakt', ru: 'Контакт', ar: 'اتصال', pt: 'Contato' },
  电话: { zh: '电话', en: 'Phone', ja: '電話', ko: '전화', es: 'Teléfono', fr: 'Téléphone', de: 'Telefon', ru: 'Телефон', ar: 'هاتف', pt: 'Telefone' },
  邮箱: { zh: '邮箱', en: 'Email', ja: 'メール', ko: '이메일', es: 'Correo', fr: 'Email', de: 'E-Mail', ru: 'Почта', ar: 'بريد إلكتروني', pt: 'E-mail' },
  版本: { zh: '版本', en: 'Version', ja: 'バージョン', ko: '버전', es: 'Versión', fr: 'Version', de: 'Version', ru: 'Версия', ar: 'إصدار', pt: 'Versão' },
  功能: { zh: '功能', en: 'Feature', ja: '機能', ko: '기능', es: 'Función', fr: 'Fonctionnalité', de: 'Funktion', ru: 'Функция', ar: 'وظيفة', pt: 'Recurso' },
  设置: { zh: '设置', en: 'Settings', ja: '設定', ko: '설정', es: 'Configuración', fr: 'Paramètres', de: 'Einstellungen', ru: 'Настройки', ar: 'إعدادات', pt: 'Configurações' },
  页面: { zh: '页面', en: 'Page', ja: 'ページ', ko: '페이지', es: 'Página', fr: 'Page', de: 'Seite', ru: 'Страница', ar: 'صفحة', pt: 'Página' },
  按钮: { zh: '按钮', en: 'Button', ja: 'ボタン', ko: '버튼', es: 'Botón', fr: 'Bouton', de: 'Schaltfläche', ru: 'Кнопка', ar: 'زر', pt: 'Botão' },
  链接: { zh: '链接', en: 'Link', ja: 'リンク', ko: '링크', es: 'Enlace', fr: 'Lien', de: 'Link', ru: 'Ссылка', ar: 'رابط', pt: 'Link' },
  选择: { zh: '选择', en: 'Select', ja: '選択', ko: '선택', es: 'Seleccionar', fr: 'Sélectionner', de: 'Auswählen', ru: 'Выбрать', ar: 'اختيار', pt: 'Selecionar' },
  选项: { zh: '选项', en: 'Option', ja: 'オプション', ko: '옵션', es: 'Opción', fr: 'Option', de: 'Option', ru: 'Опция', ar: 'خيار', pt: 'Opção' },
  全部: { zh: '全部', en: 'All', ja: 'すべて', ko: '전체', es: 'Todo', fr: 'Tout', de: 'Alle', ru: 'Все', ar: 'الكل', pt: 'Todos' },
  我的: { zh: '我的', en: 'My', ja: 'マイ', ko: '내', es: 'Mi', fr: 'Mon', de: 'Mein', ru: 'Мой', ar: 'بلدي', pt: 'Meu' },
  新的: { zh: '新的', en: 'New', ja: '新規', ko: '새', es: 'Nuevo', fr: 'Nouveau', de: 'Neu', ru: 'Новый', ar: 'جديد', pt: 'Novo' },
  旧的: { zh: '旧的', en: 'Old', ja: '古い', ko: '오래된', es: 'Viejo', fr: 'Ancien', de: 'Alt', ru: 'Старый', ar: 'قديم', pt: 'Velho' },
  好的: { zh: '好的', en: 'OK', ja: 'はい', ko: '네', es: 'Vale', fr: "D'accord", de: 'OK', ru: 'Хорошо', ar: 'حسنا', pt: 'OK' },
  是的: { zh: '是的', en: 'Yes', ja: 'はい', ko: '네', es: 'Sí', fr: 'Oui', de: 'Ja', ru: 'Да', ar: 'نعم', pt: 'Sim' },
  不是: { zh: '不是', en: 'No', ja: 'いいえ', ko: '아니요', es: 'No', fr: 'Non', de: 'Nein', ru: 'Нет', ar: 'لا', pt: 'Não' },
  了解: { zh: '了解', en: 'Understand', ja: '理解', ko: '이해', es: 'Entender', fr: 'Comprendre', de: 'Verstehen', ru: 'Понять', ar: 'فهم', pt: 'Entender' },
  知道: { zh: '知道', en: 'Know', ja: '知る', ko: '알다', es: 'Saber', fr: 'Savoir', de: 'Wissen', ru: 'Знать', ar: 'معرفة', pt: 'Saber' },
  需要: { zh: '需要', en: 'Need', ja: '必要', ko: '필요', es: 'Necesitar', fr: 'Besoin', de: 'Brauchen', ru: 'Нужно', ar: 'بحاجة', pt: 'Precisar' },
  想要: { zh: '想要', en: 'Want', ja: '欲しい', ko: '원하다', es: 'Querer', fr: 'Vouloir', de: 'Wollen', ru: 'Хотеть', ar: 'يريد', pt: 'Querer' },
  咨询: { zh: '咨询', en: 'Inquiry', ja: '問い合わせ', ko: '문의', es: 'Consulta', fr: 'Demande', de: 'Anfrage', ru: 'Запрос', ar: 'استفسار', pt: 'Consulta' },
  回复: { zh: '回复', en: 'Reply', ja: '返信', ko: '답변', es: 'Responder', fr: 'Répondre', de: 'Antworten', ru: 'Ответить', ar: 'رد', pt: 'Responder' },
  回答: { zh: '回答', en: 'Answer', ja: '回答', ko: '답변', es: 'Respuesta', fr: 'Réponse', de: 'Antwort', ru: 'Ответ', ar: 'إجابة', pt: 'Resposta' },
  解决: { zh: '解决', en: 'Solve', ja: '解決', ko: '해결', es: 'Resolver', fr: 'Résoudre', de: 'Lösen', ru: 'Решить', ar: 'حل', pt: 'Resolver' },
  处理: { zh: '处理', en: 'Process', ja: '処理', ko: '처리', es: 'Procesar', fr: 'Traiter', de: 'Verarbeiten', ru: 'Обработать', ar: 'معالجة', pt: 'Processar' },
  受理: { zh: '受理', en: 'Accept', ja: '受付', ko: '접수', es: 'Aceptar', fr: 'Accepter', de: 'Annehmen', ru: 'Принять', ar: 'قبول', pt: 'Aceitar' },
  是否: { zh: '是否', en: 'Whether', ja: 'かどうか', ko: '여부', es: 'Si', fr: 'Si', de: 'Ob', ru: 'Ли', ar: 'سواء', pt: 'Se' },
  可以: { zh: '可以', en: 'Can', ja: 'できる', ko: '가능', es: 'Puede', fr: 'Peut', de: 'Können', ru: 'Можно', ar: 'يمكن', pt: 'Pode' },
  不能: { zh: '不能', en: 'Cannot', ja: 'できない', ko: '불가', es: 'No puede', fr: 'Ne peut pas', de: 'Kann nicht', ru: 'Нельзя', ar: 'لا يمكن', pt: 'Não pode' },
  可能: { zh: '可能', en: 'Possible', ja: '可能', ko: '가능', es: 'Posible', fr: 'Possible', de: 'Möglich', ru: 'Возможно', ar: 'ممكن', pt: 'Possível' },
  已经: { zh: '已经', en: 'Already', ja: '既に', ko: '이미', es: 'Ya', fr: 'Déjà', de: 'Bereits', ru: 'Уже', ar: 'بالفعل', pt: 'Já' },
  还没: { zh: '还没', en: 'Not yet', ja: 'まだ', ko: '아직', es: 'Todavía no', fr: 'Pas encore', de: 'Noch nicht', ru: 'Ещё нет', ar: 'ليس بعد', pt: 'Ainda não' },
  现在: { zh: '现在', en: 'Now', ja: '今', ko: '지금', es: 'Ahora', fr: 'Maintenant', de: 'Jetzt', ru: 'Сейчас', ar: 'الآن', pt: 'Agora' },
  以后: { zh: '以后', en: 'Later', ja: '後で', ko: '나중에', es: 'Más tarde', fr: 'Plus tard', de: 'Später', ru: 'Позже', ar: 'لاحقا', pt: 'Mais tarde' },
  之前: { zh: '之前', en: 'Before', ja: '前に', ko: '전에', es: 'Antes', fr: 'Avant', de: 'Vorher', ru: 'До', ar: 'قبل', pt: 'Antes' },
  因为: { zh: '因为', en: 'Because', ja: 'なぜなら', ko: '왜냐하면', es: 'Porque', fr: 'Parce que', de: 'Weil', ru: 'Потому что', ar: 'لأن', pt: 'Porque' },
  所以: { zh: '所以', en: 'So', ja: 'だから', ko: '그래서', es: 'Así que', fr: 'Donc', de: 'Also', ru: 'Поэтому', ar: 'لذلك', pt: 'Então' },
  但是: { zh: '但是', en: 'But', ja: 'しかし', ko: '하지만', es: 'Pero', fr: 'Mais', de: 'Aber', ru: 'Но', ar: 'لكن', pt: 'Mas' },
  或者: { zh: '或者', en: 'Or', ja: 'または', ko: '또는', es: 'O', fr: 'Ou', de: 'Oder', ru: 'Или', ar: 'أو', pt: 'Ou' },
  和: { zh: '和', en: 'And', ja: 'と', ko: '과', es: 'Y', fr: 'Et', de: 'Und', ru: 'И', ar: 'و', pt: 'E' },
}

function buildReverseDictionary(): Map<string, Map<LanguageCode, string>> {
  const reverseMap = new Map<string, Map<LanguageCode, string>>()
  for (const [zhTerm, translations] of Object.entries(translationDictionary)) {
    for (const [lang, term] of Object.entries(translations) as [LanguageCode, string][]) {
      if (lang === 'zh') continue
      const lowerTerm = term.toLowerCase()
      if (!reverseMap.has(lowerTerm)) {
        reverseMap.set(lowerTerm, new Map())
      }
      reverseMap.get(lowerTerm)!.set(lang, zhTerm)
    }
  }
  return reverseMap
}

const reverseDictionary = buildReverseDictionary()

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function applyGlossary(
  text: string,
  sourceLang: LanguageCode,
  targetLang: LanguageCode
): string {
  const glossaryEntries = store.getGlossaryByLangPair(sourceLang, targetLang)
  if (glossaryEntries.length === 0) return text

  const sortedEntries = [...glossaryEntries].sort(
    (a, b) => b.sourceTerm.length - a.sourceTerm.length
  )

  let result = text
  for (const entry of sortedEntries) {
    const regex = new RegExp(escapeRegExp(entry.sourceTerm), 'g')
    result = result.replace(regex, entry.targetTerm)
  }
  return result
}

function translateWithDictionary(
  text: string,
  sourceLang: LanguageCode,
  targetLang: LanguageCode
): string {
  if (sourceLang === targetLang) return text

  if (sourceLang === 'zh') {
    const sortedKeys = Object.keys(translationDictionary).sort(
      (a, b) => b.length - a.length
    )
    let result = text
    for (const key of sortedKeys) {
      const translations = translationDictionary[key]
      if (translations && translations[targetLang]) {
        const regex = new RegExp(escapeRegExp(key), 'g')
        result = result.replace(regex, translations[targetLang])
      }
    }
    return result
  }

  const langReverseMap = new Map<string, string>()
  for (const [term, langMap] of reverseDictionary.entries()) {
    const zh = langMap.get(sourceLang)
    if (zh) {
      langReverseMap.set(term, zh)
    }
  }

  const sortedTerms = Array.from(langReverseMap.keys()).sort(
    (a, b) => b.length - a.length
  )

  let tempText = text
  const placeholderMap = new Map<string, string>()
  let idx = 0

  for (const term of sortedTerms) {
    const zh = langReverseMap.get(term)!
    const caseInsensitiveRegex = new RegExp(escapeRegExp(term), 'gi')
    const matches = tempText.match(caseInsensitiveRegex)
    if (matches) {
      for (const match of matches) {
        const placeholder = `__PH_${idx}__`
        idx++
        const zhTranslations = translationDictionary[zh]
        const targetTrans = zhTranslations
          ? zhTranslations[targetLang] || zh
          : zh
        placeholderMap.set(placeholder, targetTrans)
        tempText = tempText.replace(match, placeholder)
      }
    }
  }

  let result = tempText
  for (const [placeholder, trans] of placeholderMap.entries()) {
    result = result.replace(placeholder, trans)
  }

  return result
}

export function translateText(
  text: string,
  sourceLang: LanguageCode,
  targetLang: LanguageCode
): string {
  if (!text || sourceLang === targetLang) return text

  const glossaryApplied = applyGlossary(text, sourceLang, targetLang)
  const dictTranslated = translateWithDictionary(
    glossaryApplied,
    sourceLang,
    targetLang
  )

  return dictTranslated
}

export function createCorrection(params: {
  sessionId: string
  agentId: string
  sourceLang: LanguageCode
  targetLang: LanguageCode
  originalText: string
  machineTranslation: string
  correctedTranslation: string
}): CorrectionRecord {
  const now = Date.now()
  const newId = `corr-${now}-${Math.random().toString(36).slice(2, 8)}`

  const record: CorrectionRecord = {
    id: newId,
    sessionId: params.sessionId,
    agentId: params.agentId,
    sourceLang: params.sourceLang,
    targetLang: params.targetLang,
    originalText: params.originalText,
    machineTranslation: params.machineTranslation,
    correctedTranslation: params.correctedTranslation,
    approved: false,
    appliedToGlossary: false,
    createdAt: now,
  }

  return store.addCorrection(record)
}

export function recordCorrection(
  sessionId: string,
  agentId: string,
  sourceLang: LanguageCode,
  targetLang: LanguageCode,
  originalText: string,
  machineTranslation: string,
  correctedTranslation: string
): CorrectionRecord {
  return createCorrection({
    sessionId,
    agentId,
    sourceLang,
    targetLang,
    originalText,
    machineTranslation,
    correctedTranslation,
  })
}

export function getAllCorrections(): CorrectionRecord[] {
  return store.getCorrections()
}

export function getCorrectionRecordById(id: string): CorrectionRecord | undefined {
  return store.getCorrectionById(id)
}

export function markCorrectionApproved(id: string): CorrectionRecord | undefined {
  return store.approveCorrection(id)
}

export function markCorrectionAppliedToGlossary(
  id: string
): CorrectionRecord | undefined {
  return store.applyCorrectionToGlossary(id)
}

export function addCorrectionToGlossary(
  correctionId: string,
  category = 'learned',
  note?: string
): GlossaryEntry | null {
  const correction = store.getCorrectionById(correctionId)
  if (!correction) return null

  const entry = store.addGlossaryEntry({
    sourceLang: correction.sourceLang,
    targetLang: correction.targetLang,
    sourceTerm: correction.originalText,
    targetTerm: correction.correctedTranslation,
    category,
    note,
    source: 'learned',
  })

  store.applyCorrectionToGlossary(correctionId)

  return entry
}

export default {
  translateText,
  applyGlossary,
  createCorrection,
  recordCorrection,
  getAllCorrections,
  getCorrectionRecordById,
  markCorrectionApproved,
  markCorrectionAppliedToGlossary,
  addCorrectionToGlossary,
}
