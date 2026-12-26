import { db } from '@/lib/db'
import { PODCASTS_SEED, TIPS_SEED } from '@/lib/content'

let seeded = false

export async function ensureSeed() {
  if (seeded) return
  try {
    const tipCount = await db.tip.count()
    if (tipCount === 0) {
      await db.tip.createMany({
        data: TIPS_SEED.map((t) => ({ ...t, steps: JSON.stringify(t.steps) })),
      })
    }
    const podcastCount = await db.podcast.count()
    if (podcastCount === 0) {
      await db.podcast.createMany({ data: PODCASTS_SEED })
    }
    seeded = true
  } catch (err) {
    console.error('ensureSeed failed', err)
  }
}
