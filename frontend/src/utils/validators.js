import { z } from 'zod'

export const projectSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title must be less than 100 characters'),
  description: z.string().max(500, 'Description must be less than 500 characters').optional().or(z.literal('')),
  regionCode: z.string().min(1, 'Region code is required'),
  qualityTier: z.enum(['economy', 'standard', 'premium'], {
    errorMap: () => ({ message: 'Quality tier must be economy, standard, or premium' }),
  }),
})

export function generateObjectId() {
  // Generate MongoDB-compatible ObjectId string (24 hex characters)
  const timestamp = Math.floor(new Date().getTime() / 1000).toString(16)
  const random = Array.from({ length: 16 }, () => 
    Math.floor(Math.random() * 16).toString(16)
  ).join('')
  return (timestamp + random).padEnd(24, '0').substring(0, 24)
}

