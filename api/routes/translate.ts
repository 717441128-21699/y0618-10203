import { Router, type Request, type Response } from 'express'
import type { LanguageCode, TranslationQuality } from '../../shared/types'
import store from '../store'
import { translateText } from '../services/translationService'

const router = Router()

router.post('/', async (req: Request, res: Response): Promise<void> => {
  const { text, sourceLang, targetLang } = req.body as {
    text: string
    sourceLang: LanguageCode
    targetLang: LanguageCode
  }

  if (!text || !sourceLang || !targetLang) {
    res.status(400).json({
      success: false,
      error: 'Missing required fields: text, sourceLang, targetLang',
    })
    return
  }

  const translatedText = translateText(text, sourceLang, targetLang)

  res.status(200).json({
    success: true,
    data: { translatedText },
  })
})

router.post('/feedback', async (req: Request, res: Response): Promise<void> => {
  const { sessionId, messageId, quality } = req.body as {
    sessionId: string
    messageId: string
    quality: TranslationQuality
  }

  if (!sessionId || !messageId) {
    res.status(400).json({
      success: false,
      error: 'Missing required fields: sessionId, messageId',
    })
    return
  }

  const updatedMessage = store.updateMessage(sessionId, messageId, { quality })

  if (!updatedMessage) {
    res.status(404).json({
      success: false,
      error: 'Session or message not found',
    })
    return
  }

  res.status(200).json({
    success: true,
    message: 'Feedback recorded successfully',
  })
})

export default router
