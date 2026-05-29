import OpenAI from 'openai'
import { NextResponse } from 'next/server'

export async function POST(req) {

  try {

    // CHECK API KEY
    if (!process.env.OPENAI_API_KEY) {

      return NextResponse.json({
        error: 'Thiếu OPENAI_API_KEY'
      }, {
        status: 500
      })
    }

    const body = await req.json()

    const {
      message
    } = body

    // CREATE OPENAI
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    })

    // CHAT
    const completion =
      await openai.chat.completions.create({

        model: 'gpt-4o-mini',

        messages: [
          {
            role: 'system',
            content:
              'Bạn là chuyên gia tư vấn vợt cầu lông.'
          },
          {
            role: 'user',
            content: message
          }
        ]

      })

    return NextResponse.json({

      reply:
        completion.choices[0].message.content

    })

  } catch (err) {

    return NextResponse.json({

      error: err.message

    }, {
      status: 500
    })
  }
}