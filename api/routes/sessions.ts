import { Router, type Request, type Response } from 'express'
import store from '../store.js'
import { translateText, recordCorrection } from '../services/translationService.js'

const router = Router()

router.get('/', (req: Request, res: Response): void => {
  const { agentId } = req.query
  const sessions = store.getSessions(agentId as string | undefined)
  res.status(200).json({ success: true, data: sessions })
})

router.get('/:id', (req: Request, res: Response): void => {
  const { id } = req.params
  const session = store.getSessionById(id)
  if (!session) {
    res.status(404).json({ success: false, error: '会话不存在' })
    return
  }
  res.status(200).json({ success: true, data: session })
})

router.post('/:id/messages', (req: Request, res: Response): void => {
  const { id } = req.params
  const { type, originalText, originalLang } = req.body

  if (!type || !originalText || !originalLang) {
    res.status(400).json({ success: false, error: '缺少必要参数' })
    return
  }

  const session = store.getSessionById(id)
  if (!session) {
    res.status(404).json({ success: false, error: '会话不存在' })
    return
  }

  const translatedLang = type === 'customer' ? session.agentLang : session.customerLang
  const translatedText = translateText(originalText, originalLang, translatedLang)

  const newMessage = store.addMessageToSession(id, {
    sessionId: id,
    type,
    originalText,
    originalLang,
    translatedText,
    translatedLang,
    isCorrected: false,
    quality: null,
  })

  if (!newMessage) {
    res.status(500).json({ success: false, error: '添加消息失败' })
    return
  }

  res.status(201).json({ success: true, data: newMessage })
})

router.put('/:id/messages/:msgId', (req: Request, res: Response): void => {
  const { id, msgId } = req.params
  const { translatedText } = req.body

  if (!translatedText) {
    res.status(400).json({ success: false, error: '缺少译文参数' })
    return
  }

  const session = store.getSessionById(id)
  if (!session) {
    res.status(404).json({ success: false, error: '会话不存在' })
    return
  }

  const message = session.messages.find((m) => m.id === msgId)
  if (!message) {
    res.status(404).json({ success: false, error: '消息不存在' })
    return
  }

  if (message.translatedText === translatedText) {
    res.status(200).json({ success: true, data: message })
    return
  }

  const originalTranslation = message.translatedText

  recordCorrection(
    id,
    session.agentId,
    message.originalLang,
    message.translatedLang,
    message.originalText,
    originalTranslation,
    translatedText
  )

  const updatedMessage = store.updateMessage(id, msgId, {
    translatedText,
    isCorrected: true,
    originalTranslation,
  })

  if (!updatedMessage) {
    res.status(500).json({ success: false, error: '更新消息失败' })
    return
  }

  res.status(200).json({ success: true, data: updatedMessage })
})

export default router
