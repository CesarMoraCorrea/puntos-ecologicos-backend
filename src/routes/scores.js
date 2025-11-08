import express from 'express'
import Player from '../models/Player.js'
import Score from '../models/Score.js'

const router = express.Router()

// Guardar puntaje
router.post('/', async (req, res) => {
  const { studentId, points, correctCount = 0 } = req.body
  if (!studentId || typeof points !== 'number') {
    return res.status(400).json({ error: 'studentId y points son obligatorios.' })
  }
  try {
    const player = await Player.findOne({ studentId })
    if (!player) {
      return res.status(404).json({ error: 'Jugador no encontrado.' })
    }
    const score = await Score.create({ player: player._id, points, correctCount })
    res.json(await score.populate('player'))
  } catch (e) {
    res.status(500).json({ error: 'Error guardando puntaje.' })
  }
})

export default router