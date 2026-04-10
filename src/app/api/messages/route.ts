import { NextResponse } from 'next/server'
import { getConversationWith } from '@/app/actions/profile'
import { requireUser } from '@/lib/dal'

export async function GET(request: Request) {
  try {
    const user = await requireUser()
    const { searchParams } = new URL(request.url)
    const partnerId = searchParams.get('partner')

    if (!partnerId) {
      return NextResponse.json({ error: 'Missing partner ID' }, { status: 400 })
    }

    const messages = await getConversationWith(partnerId)
    return NextResponse.json(messages)
  } catch (error) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}
