"use client"

import { useState } from "react"

export default function AIPage() {

  const [budget, setBudget] = useState("")
  const [playStyle, setPlayStyle] = useState("")
  const [level, setLevel] = useState("")
  const [result, setResult] = useState("")
  const [loading, setLoading] = useState(false)

  async function askAI() {

    setLoading(true)

    const res = await fetch("/api/recommend", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        budget: Number(budget),
        play_style: playStyle,
        level
      })
    })

    const data = await res.json()

    setResult(data.result)

    setLoading(false)
  }

  return (
    <main className="min-h-screen bg-gray-100 p-6">

      <div className="max-w-2xl mx-auto bg-white p-8 rounded-3xl shadow-lg">

        <h1 className="text-4xl font-bold mb-6">
          🤖 AI Tư Vấn Vợt
        </h1>

        <div className="space-y-4">

          <input
            type="number"
            placeholder="Ngân sách"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="w-full border p-4 rounded-2xl"
          />

          <input
            type="text"
            placeholder="Lối chơi (công, thủ, công thủ toàn diện...)"
            value={playStyle}
            onChange={(e) => setPlayStyle(e.target.value)}
            className="w-full border p-4 rounded-2xl"
          />

          <input
            type="text"
            placeholder="Trình độ"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="w-full border p-4 rounded-2xl"
          />

          <button
            onClick={askAI}
            className="bg-black text-white px-6 py-4 rounded-2xl w-full text-xl"
          >
            {loading ? "Đang tư vấn..." : "Hỏi AI"}
          </button>

          {result && (

            <div className="bg-gray-100 p-5 rounded-2xl mt-6 whitespace-pre-wrap">

              {result}

            </div>

          )}

        </div>

      </div>

    </main>
  )
}