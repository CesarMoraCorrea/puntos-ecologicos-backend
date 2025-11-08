import express from 'express'
import Player from '../models/Player.js'

const router = express.Router()

// Crear/registrar jugador
router.post('/', async (req, res) => {
  const { firstName, lastName, studentId } = req.body
  if (!firstName || !lastName || !studentId) {
    return res.status(400).json({ error: 'Todos los campos son obligatorios.' })
  }
  try {
    let player = await Player.findOne({ studentId })
    if (!player) {
      player = await Player.create({ firstName, lastName, studentId })
    }
    res.json(player)
  } catch (e) {
    // Manejo de duplicado
    if (e.code === 11000) {
      const player = await Player.findOne({ studentId })
      return res.json(player)
    }
    res.status(500).json({ error: 'Error creando jugador' })
  }
})

export default router