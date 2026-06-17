import { Router, type Request, type Response } from 'express'
import type { LanguageCode, GlossaryEntry as GlossaryEntryType } from '../../shared/types'
import store from '../store'
import { addCorrectionToGlossary, markCorrectionApproved } from '../services/translationService'

const router = Router()

router.get('/', async (req: Request, res: Response): Promise<void> => {
  const { sourceLang, targetLang, category, keyword } = req.query as {
    sourceLang?: LanguageCode
    targetLang?: LanguageCode
    category?: string
    keyword?: string
  }

  const filters = { sourceLang, targetLang, category, keyword }
  const list = store.getGlossary(filters)

  res.status(200).json({
    success: true,
    data: list,
  })
})

router.post('/', async (req: Request, res: Response): Promise<void> => {
  const { sourceLang, targetLang, sourceTerm, targetTerm, category, note } = req.body as {
    sourceLang: LanguageCode
    targetLang: LanguageCode
    sourceTerm: string
    targetTerm: string
    category: string
    note?: string
  }

  if (!sourceLang || !targetLang || !sourceTerm || !targetTerm || !category) {
    res.status(400).json({
      success: false,
      error: 'Missing required fields: sourceLang, targetLang, sourceTerm, targetTerm, category',
    })
    return
  }

  const newEntry = store.addGlossaryEntry({
    sourceLang,
    targetLang,
    sourceTerm,
    targetTerm,
    category,
    note,
    source: 'manual',
  })

  res.status(201).json({
    success: true,
    data: newEntry,
  })
})

router.put('/:id', async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params
  const { sourceTerm, targetTerm, category, note } = req.body as Partial<
    Pick<GlossaryEntryType, 'sourceTerm' | 'targetTerm' | 'category' | 'note'>
  >

  const updatedEntry = store.updateGlossaryEntry(id, { sourceTerm, targetTerm, category, note })

  if (!updatedEntry) {
    res.status(404).json({
      success: false,
      error: 'Glossary entry not found',
    })
    return
  }

  res.status(200).json({
    success: true,
    data: updatedEntry,
  })
})

router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params

  const deleted = store.deleteGlossaryEntry(id)

  if (!deleted) {
    res.status(404).json({
      success: false,
      error: 'Glossary entry not found',
    })
    return
  }

  res.status(200).json({
    success: true,
    message: 'Glossary entry deleted successfully',
  })
})

router.get('/corrections', async (req: Request, res: Response): Promise<void> => {
  const list = store.getCorrections()

  res.status(200).json({
    success: true,
    data: list,
  })
})

router.post('/corrections/:id/approve', async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params

  const correction = store.getCorrectionById(id)
  if (!correction) {
    res.status(404).json({
      success: false,
      error: 'Correction record not found',
    })
    return
  }

  markCorrectionApproved(id)
  const glossaryEntry = addCorrectionToGlossary(id)

  res.status(200).json({
    success: true,
    message: 'Correction approved and applied to glossary',
    data: glossaryEntry,
  })
})

export default router
