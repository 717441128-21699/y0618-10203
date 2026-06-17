import { Router, type Request, type Response } from 'express'
import store from '../store.js'

const router = Router()

router.post('/login', (req: Request, res: Response): void => {
  const { username, password } = req.body

  if (!username || !password) {
    res.status(400).json({ success: false, error: '用户名和密码不能为空' })
    return
  }

  const user = store.getUserByUsername(username)
  if (!user) {
    res.status(401).json({ success: false, error: '用户名或密码错误' })
    return
  }

  const isValid = store.verifyPassword(username, password)
  if (!isValid) {
    res.status(401).json({ success: false, error: '用户名或密码错误' })
    return
  }

  const token = `demo-token-${user.id}`
  res.status(200).json({ success: true, token, user })
})

router.get('/profile', (req: Request, res: Response): void => {
  const user = store.getUserByUsername('agent')
  if (!user) {
    res.status(404).json({ success: false, error: '用户不存在' })
    return
  }
  res.status(200).json({ success: true, user })
})

export default router
