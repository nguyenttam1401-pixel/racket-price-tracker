'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Home() {

  const [rackets, setRackets] = useState([])
  const [search, setSearch] = useState('')

  async function getRackets() {

    let query = supabase
      .from('rackets')
      .select('*')

    if (search) {
      query = query.ilike(
        'name',
        `%${search}%`
      )
    }

    const { data } = await query

    setRackets(data || [])
  }

  useEffect(() => {
    getRackets()
  }, [search])

  return (
    <main className="min-h-screen bg-gray-100 p-6">

      <div className="max-w-7xl mx-auto">

        <div className="bg-black text-white p-8 rounded-3xl mb-8">

          <h1 className="text-5xl font-bold">
            Racket Price VN
          </h1>

          <p className="text-gray-300 mt-3">
            Tra cứu giá vợt cầu lông
          </p>

        </div>

        <input
          type="text"
          placeholder="Tìm vợt..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
          className="w-full p-4 rounded-2xl border mb-8 text-xl"
        />

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

          {rackets.map((racket) => (

            <div
              key={racket.id}
              className="bg-white rounded-3xl shadow-lg p-5"
            >

              <img
                src={racket.image}
                alt=""
                className="w-full h-60 object-cover rounded-2xl"
              />

              <h2 className="text-2xl font-bold mt-4">
                {racket.name}
              </h2>

              <p className="text-gray-500 mt-2">
                {racket.brand}
              </p>

              <div className="text-3xl font-bold text-green-600 mt-4">
                {racket.price}đ
              </div>

              <div className="mt-4 inline-block bg-black text-white px-4 py-2 rounded-full">
                {racket.condition}
              </div>

            </div>

          ))}

        </div>

      </div>
    </main>
  )
}