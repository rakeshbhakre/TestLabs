import mongoose from 'mongoose'
import dotenv from 'dotenv'
import RateCard from './src/models/RateCard.js'

dotenv.config()

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/infraai'

async function seedRateCards() {
  try {
    await mongoose.connect(MONGO_URI)
    console.log('✅ Connected to MongoDB')

    // Clear existing rate cards
    await RateCard.deleteMany({})
    console.log('🗑️ Cleared existing rate cards')

    // Sample rate cards for different regions and tiers
    const rateCards = [
      // Pune - Economy
      {
        regionCode: 'IN-PN',
        regionName: 'Pune',
        qualityTier: 'economy',
        currency: 'INR',
        materials: {
          cement_bag: 340,
          steel_kg: 57,
          brick_piece: 7.5,
          sand_cuft: 77,
          aggregate_cuft: 93,
          paint_litre: 235,
          glass_sqft: 460,
          wood_sqft: 185,
        },
        labor: {
          mason_per_day: 720,
          painter_per_day: 570,
          helper_per_day: 360,
          electrician_per_day: 820,
          plumber_per_day: 820,
        },
        equipment: {
          mixer_per_day: 1250,
          crane_per_day: 2700,
        },
        isActive: true,
      },
      // Pune - Standard
      {
        regionCode: 'IN-PN',
        regionName: 'Pune',
        qualityTier: 'standard',
        currency: 'INR',
        materials: {
          cement_bag: 390,
          steel_kg: 71,
          brick_piece: 9.5,
          sand_cuft: 97,
          aggregate_cuft: 113,
          paint_litre: 335,
          glass_sqft: 660,
          wood_sqft: 285,
        },
        labor: {
          mason_per_day: 920,
          painter_per_day: 770,
          helper_per_day: 460,
          electrician_per_day: 1020,
          plumber_per_day: 1020,
        },
        equipment: {
          mixer_per_day: 1850,
          crane_per_day: 3700,
        },
        isActive: true,
      },
      // Pune - Premium
      {
        regionCode: 'IN-PN',
        regionName: 'Pune',
        qualityTier: 'premium',
        currency: 'INR',
        materials: {
          cement_bag: 490,
          steel_kg: 97,
          brick_piece: 11.5,
          sand_cuft: 117,
          aggregate_cuft: 143,
          paint_litre: 485,
          glass_sqft: 960,
          wood_sqft: 485,
        },
        labor: {
          mason_per_day: 1220,
          painter_per_day: 1020,
          helper_per_day: 670,
          electrician_per_day: 1420,
          plumber_per_day: 1420,
        },
        equipment: {
          mixer_per_day: 2250,
          crane_per_day: 4700,
        },
        isActive: true,
      },
      // Mumbai - Economy
      {
        regionCode: 'IN-MH',
        regionName: 'Mumbai',
        qualityTier: 'economy',
        currency: 'INR',
        materials: {
          cement_bag: 350,
          steel_kg: 60,
          brick_piece: 8,
          sand_cuft: 80,
          aggregate_cuft: 100,
          paint_litre: 250,
          glass_sqft: 500,
          wood_sqft: 200,
        },
        labor: {
          mason_per_day: 800,
          painter_per_day: 600,
          helper_per_day: 400,
          electrician_per_day: 900,
          plumber_per_day: 900,
        },
        equipment: {
          mixer_per_day: 1500,
          crane_per_day: 3000,
        },
        isActive: true,
      },
      // Mumbai - Standard
      {
        regionCode: 'IN-MH',
        regionName: 'Mumbai',
        qualityTier: 'standard',
        currency: 'INR',
        materials: {
          cement_bag: 400,
          steel_kg: 75,
          brick_piece: 10,
          sand_cuft: 100,
          aggregate_cuft: 120,
          paint_litre: 350,
          glass_sqft: 700,
          wood_sqft: 300,
        },
        labor: {
          mason_per_day: 1000,
          painter_per_day: 800,
          helper_per_day: 500,
          electrician_per_day: 1100,
          plumber_per_day: 1100,
        },
        equipment: {
          mixer_per_day: 2000,
          crane_per_day: 4000,
        },
        isActive: true,
      },
      // Mumbai - Premium
      {
        regionCode: 'IN-MH',
        regionName: 'Mumbai',
        qualityTier: 'premium',
        currency: 'INR',
        materials: {
          cement_bag: 500,
          steel_kg: 100,
          brick_piece: 12,
          sand_cuft: 120,
          aggregate_cuft: 150,
          paint_litre: 500,
          glass_sqft: 1000,
          wood_sqft: 500,
        },
        labor: {
          mason_per_day: 1300,
          painter_per_day: 1100,
          helper_per_day: 700,
          electrician_per_day: 1500,
          plumber_per_day: 1500,
        },
        equipment: {
          mixer_per_day: 2500,
          crane_per_day: 5000,
        },
        isActive: true,
      },
      // Delhi - Economy
      {
        regionCode: 'IN-DL',
        regionName: 'Delhi',
        qualityTier: 'economy',
        currency: 'INR',
        materials: {
          cement_bag: 320,
          steel_kg: 55,
          brick_piece: 7,
          sand_cuft: 75,
          aggregate_cuft: 90,
          paint_litre: 230,
          glass_sqft: 450,
          wood_sqft: 180,
        },
        labor: {
          mason_per_day: 700,
          painter_per_day: 550,
          helper_per_day: 350,
          electrician_per_day: 800,
          plumber_per_day: 800,
        },
        equipment: {
          mixer_per_day: 1200,
          crane_per_day: 2500,
        },
        isActive: true,
      },
      // Delhi - Standard
      {
        regionCode: 'IN-DL',
        regionName: 'Delhi',
        qualityTier: 'standard',
        currency: 'INR',
        materials: {
          cement_bag: 380,
          steel_kg: 70,
          brick_piece: 9,
          sand_cuft: 95,
          aggregate_cuft: 110,
          paint_litre: 330,
          glass_sqft: 650,
          wood_sqft: 280,
        },
        labor: {
          mason_per_day: 900,
          painter_per_day: 750,
          helper_per_day: 450,
          electrician_per_day: 1000,
          plumber_per_day: 1000,
        },
        equipment: {
          mixer_per_day: 1800,
          crane_per_day: 3500,
        },
        isActive: true,
      },
      // Delhi - Premium
      {
        regionCode: 'IN-DL',
        regionName: 'Delhi',
        qualityTier: 'premium',
        currency: 'INR',
        materials: {
          cement_bag: 480,
          steel_kg: 95,
          brick_piece: 11,
          sand_cuft: 115,
          aggregate_cuft: 140,
          paint_litre: 480,
          glass_sqft: 950,
          wood_sqft: 480,
        },
        labor: {
          mason_per_day: 1200,
          painter_per_day: 1000,
          helper_per_day: 650,
          electrician_per_day: 1400,
          plumber_per_day: 1400,
        },
        equipment: {
          mixer_per_day: 2200,
          crane_per_day: 4500,
        },
        isActive: true,
      },
      // Bangalore - Economy
      {
        regionCode: 'IN-BL',
        regionName: 'Bangalore',
        qualityTier: 'economy',
        currency: 'INR',
        materials: {
          cement_bag: 330,
          steel_kg: 58,
          brick_piece: 7.5,
          sand_cuft: 78,
          aggregate_cuft: 95,
          paint_litre: 240,
          glass_sqft: 470,
          wood_sqft: 190,
        },
        labor: {
          mason_per_day: 750,
          painter_per_day: 600,
          helper_per_day: 380,
          electrician_per_day: 850,
          plumber_per_day: 850,
        },
        equipment: {
          mixer_per_day: 1300,
          crane_per_day: 2800,
        },
        isActive: true,
      },
      // Bangalore - Standard
      {
        regionCode: 'IN-BL',
        regionName: 'Bangalore',
        qualityTier: 'standard',
        currency: 'INR',
        materials: {
          cement_bag: 390,
          steel_kg: 72,
          brick_piece: 9.5,
          sand_cuft: 98,
          aggregate_cuft: 115,
          paint_litre: 340,
          glass_sqft: 670,
          wood_sqft: 290,
        },
        labor: {
          mason_per_day: 950,
          painter_per_day: 800,
          helper_per_day: 480,
          electrician_per_day: 1050,
          plumber_per_day: 1050,
        },
        equipment: {
          mixer_per_day: 1900,
          crane_per_day: 3800,
        },
        isActive: true,
      },
      // Bangalore - Premium
      {
        regionCode: 'IN-BL',
        regionName: 'Bangalore',
        qualityTier: 'premium',
        currency: 'INR',
        materials: {
          cement_bag: 490,
          steel_kg: 98,
          brick_piece: 11.5,
          sand_cuft: 118,
          aggregate_cuft: 145,
          paint_litre: 490,
          glass_sqft: 970,
          wood_sqft: 490,
        },
        labor: {
          mason_per_day: 1250,
          painter_per_day: 1050,
          helper_per_day: 680,
          electrician_per_day: 1450,
          plumber_per_day: 1450,
        },
        equipment: {
          mixer_per_day: 2300,
          crane_per_day: 4800,
        },
        isActive: true,
      },
      // Chennai - Economy
      {
        regionCode: 'IN-CH',
        regionName: 'Chennai',
        qualityTier: 'economy',
        currency: 'INR',
        materials: {
          cement_bag: 345,
          steel_kg: 59,
          brick_piece: 7.8,
          sand_cuft: 79,
          aggregate_cuft: 97,
          paint_litre: 245,
          glass_sqft: 480,
          wood_sqft: 195,
        },
        labor: {
          mason_per_day: 780,
          painter_per_day: 580,
          helper_per_day: 390,
          electrician_per_day: 880,
          plumber_per_day: 880,
        },
        equipment: {
          mixer_per_day: 1350,
          crane_per_day: 2850,
        },
        isActive: true,
      },
      // Chennai - Standard
      {
        regionCode: 'IN-CH',
        regionName: 'Chennai',
        qualityTier: 'standard',
        currency: 'INR',
        materials: {
          cement_bag: 395,
          steel_kg: 73,
          brick_piece: 9.8,
          sand_cuft: 99,
          aggregate_cuft: 117,
          paint_litre: 345,
          glass_sqft: 680,
          wood_sqft: 295,
        },
        labor: {
          mason_per_day: 980,
          painter_per_day: 780,
          helper_per_day: 490,
          electrician_per_day: 1080,
          plumber_per_day: 1080,
        },
        equipment: {
          mixer_per_day: 1950,
          crane_per_day: 3850,
        },
        isActive: true,
      },
      // Chennai - Premium
      {
        regionCode: 'IN-CH',
        regionName: 'Chennai',
        qualityTier: 'premium',
        currency: 'INR',
        materials: {
          cement_bag: 495,
          steel_kg: 99,
          brick_piece: 11.8,
          sand_cuft: 119,
          aggregate_cuft: 147,
          paint_litre: 495,
          glass_sqft: 980,
          wood_sqft: 495,
        },
        labor: {
          mason_per_day: 1280,
          painter_per_day: 1080,
          helper_per_day: 690,
          electrician_per_day: 1480,
          plumber_per_day: 1480,
        },
        equipment: {
          mixer_per_day: 2350,
          crane_per_day: 4850,
        },
        isActive: true,
      },
    ]

    await RateCard.insertMany(rateCards)
    console.log(`✅ Seeded ${rateCards.length} rate cards`)

    const count = await RateCard.countDocuments()
    console.log(`📊 Total rate cards in database: ${count}`)

    console.log('\n✨ Database seeding completed successfully!')
  } catch (error) {
    console.error('❌ Error seeding database:', error)
    process.exit(1)
  } finally {
    await mongoose.disconnect()
    console.log('🔌 Disconnected from MongoDB')
  }
}

seedRateCards()
