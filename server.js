import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import dotenv from 'dotenv'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 4000
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/puntosEcologicos'
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173'
const CORS_ORIGINS = process.env.CORS_ORIGINS || ''
const allowedOrigins = (CORS_ORIGINS
  ? CORS_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean)
  : [CORS_ORIGIN]
).map((o) => (o.endsWith('/') ? o.slice(0, -1) : o))

app.use(
  cors({
    origin: (origin, callback) => {
      // Permitir requests sin origen (SSR, health checks) y coincidencias exactas
      if (!origin) return callback(null, true)
      const normalized = origin.endsWith('/') ? origin.slice(0, -1) : origin
      if (allowedOrigins.includes('*') || allowedOrigins.includes(normalized)) {
        return callback(null, true)
      }
      return callback(new Error('CORS: origen no permitido'))
    },
  })
)
app.use(express.json())

// Mongoose models
import Player from './src/models/Player.js'
import Score from './src/models/Score.js'

// Routes
import playersRouter from './src/routes/players.js'
import scoresRouter from './src/routes/scores.js'

app.use('/api/players', playersRouter)
app.use('/api/scores', scoresRouter)

// Health check para verificación post-despliegue
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', vercel: !!process.env.VERCEL })
})

// Raíz del dominio: devuelve un mensaje amigable
app.get('/', (req, res) => {
  res.status(200).send('Puntos Ecológicos API está funcionando. Revisa /api/health, /api/players, /api/scores, /api/leaderboard')
})

app.get('/api/leaderboard', async (req, res) => {
  const limit = Number(req.query.limit || 10)
  try {
    // Agregación: tomar el mejor puntaje por jugador
    const rows = await Score.aggregate([
      { $sort: { points: -1, correctCount: -1, createdAt: -1 } },
      {
        $group: {
          _id: '$player',
          bestPoints: { $first: '$points' },
          bestCorrect: { $first: '$correctCount' },
          playerId: { $first: '$player' },
        },
      },
      {
        $lookup: {
          from: 'players',
          localField: 'playerId',
          foreignField: '_id',
          as: 'player',
        },
      },
      { $unwind: '$player' },
      {
        $project: {
          _id: '$playerId',
          points: '$bestPoints',
          correctCount: '$bestCorrect',
          player: 1,
        },
      },
      { $sort: { points: -1, correctCount: -1 } },
      { $limit: limit },
    ])
    res.json(rows)
  } catch (e) {
    res.status(500).json({ error: 'Error obteniendo la tabla de posiciones' })
  }
})

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('MongoDB conectado')
    if (!process.env.VERCEL) {
      app.listen(PORT, () => console.log(`Servidor escuchando en http://localhost:${PORT}`))
    }
  })
  .catch((err) => {
    console.error('Error conectando a MongoDB', err.message)
    if (!process.env.VERCEL) {
      // Arrancar el servidor sin DB para permitir pruebas de UI
      app.listen(PORT, () => console.log(`Servidor (sin DB) en http://localhost:${PORT}`))
    }
  })

// Export para Vercel Serverless
export default app