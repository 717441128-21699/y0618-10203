import { Router, type Request, type Response } from 'express'
import store from '../store.js'

const router = Router()

router.get('/overview', (req: Request, res: Response): void => {
  const stats = store.getOverviewStats()
  res.json({ success: true, data: stats })
})

router.get('/language-distribution', (req: Request, res: Response): void => {
  const langStats = store.getLanguageStats()
  const distribution = langStats.map(({ language, label, sessions }) => ({
    language,
    label,
    sessions,
  }))
  res.json({ success: true, data: distribution })
})

router.get('/correction-rates', (req: Request, res: Response): void => {
  const langStats = store.getLanguageStats()
  const rates = langStats.map(({ language, label, correctionRate }) => ({
    language,
    label,
    correctionRate,
  }))
  res.json({ success: true, data: rates })
})

router.get('/trends', (req: Request, res: Response): void => {
  const daysParam = req.query.days as string | undefined
  const days = daysParam ? parseInt(daysParam, 10) : 30
  const trends = store.getTrendData(days)
  res.json({ success: true, data: trends })
})

export default router
