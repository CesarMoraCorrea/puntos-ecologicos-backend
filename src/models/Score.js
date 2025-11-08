import mongoose from 'mongoose'

const scoreSchema = new mongoose.Schema(
  {
    player: { type: mongoose.Schema.Types.ObjectId, ref: 'Player', required: true },
    points: { type: Number, required: true },
    correctCount: { type: Number, default: 0 },
  },
  { timestamps: true }
)

export default mongoose.model('Score', scoreSchema)