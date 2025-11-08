import mongoose from 'mongoose'

const playerSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    studentId: { type: String, required: true, unique: true },
  },
  { timestamps: true }
)

export default mongoose.model('Player', playerSchema)