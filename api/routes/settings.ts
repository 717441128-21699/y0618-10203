import { Router, type Request, type Response } from 'express'
import store from '../store.js'
import { LANGUAGE_LABELS, LANGUAGE_FLAGS, type LanguageCode } from '../../shared/types.js'

const router = Router()

router.get('/whitelist', (req: Request, res: Response): void => {
  const whitelist = store.getWhitelist()
  res.json({ success: true, data: whitelist })
})

router.post('/whitelist', (req: Request, res: Response): void => {
  const { agentLang, customerLang, description } = req.body as {
    agentLang: LanguageCode
    customerLang: LanguageCode
    description?: string
  }

  if (!agentLang || !customerLang) {
    res.status(400).json({ success: false, error: 'agentLang and customerLang are required' })
    return
  }

  const newEntry = store.addWhitelistEntry({ agentLang, customerLang, description })
  res.json({ success: true, data: newEntry })
})

router.delete('/whitelist/:id', (req: Request, res: Response): void => {
  const { id } = req.params
  const deleted = store.deleteWhitelistEntry(id)

  if (!deleted) {
    res.status(404).json({ success: false, error: 'Whitelist entry not found' })
    return
  }

  res.json({ success: true })
})

router.get('/agents', (req: Request, res: Response): void => {
  const users = store.getUsers()
  const agents = users
    .filter((u) => u.role === 'agent')
    .map((agent) => ({
      ...agent,
      nativeLanguageLabel: LANGUAGE_LABELS[agent.nativeLanguage],
      nativeLanguageFlag: LANGUAGE_FLAGS[agent.nativeLanguage],
    }))
  res.json({ success: true, data: agents })
})

router.put('/agents/:id', (req: Request, res: Response): void => {
  const { id } = req.params
  const { nativeLanguage } = req.body as { nativeLanguage: LanguageCode }

  if (!nativeLanguage) {
    res.status(400).json({ success: false, error: 'nativeLanguage is required' })
    return
  }

  const updated = store.updateUserNativeLanguage(id, nativeLanguage)

  if (!updated) {
    res.status(404).json({ success: false, error: 'Agent not found' })
    return
  }

  res.json({
    success: true,
    data: {
      ...updated,
      nativeLanguageLabel: LANGUAGE_LABELS[updated.nativeLanguage],
      nativeLanguageFlag: LANGUAGE_FLAGS[updated.nativeLanguage],
    },
  })
})

export default router
