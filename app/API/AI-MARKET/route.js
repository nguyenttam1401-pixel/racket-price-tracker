import OpenAI from 'openai'

import { createClient }
from '@supabase/supabase-js'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

export async function POST(req) {

  const body = await req.json()

  // lấy dữ liệu vợt
  const { data: rackets } =
    await supabase
      .from('rackets')
      .select('*')

  const prompt = `
Bạn là chuyên gia định giá vợt cầu lông cũ tại Việt Nam.

Dữ liệu giá hiện tại:

${JSON.stringify(rackets)}

Người dùng nhập:

Tên vợt:
${body.name}

Tình trạng:
${body.condition}

Hãy:
- phân tích thị trường
- so sánh với database
- định giá hợp lý

Trả về:
- khoảng giá
- nhận xét
- độ dễ bán
`

  const completion =
    await openai.chat.completions.create({

      model: 'gpt-4.1-mini',

      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]

    })

  return Response.json({
    result:
      completion.choices[0].message.content
  })
}