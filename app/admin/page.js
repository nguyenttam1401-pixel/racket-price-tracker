'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

export default function AdminPage() {

  const [user, setUser] = useState(null)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [name, setName] = useState('')
  const [brand, setBrand] = useState('')
  const [price, setPrice] = useState('')
  const [condition, setCondition] = useState('')
  const [imageFile, setImageFile] = useState(null)

  useEffect(() => {
    checkUser()
  }, [])

  async function checkUser() {

    const {
      data: { user }
    } = await supabase.auth.getUser()

    setUser(user)
  }

  async function login() {

    const { error } =
      await supabase.auth.signInWithPassword({
        email,
        password
      })

    if (error) {
      alert(error.message)
      return
    }

    alert('Đăng nhập thành công')

    checkUser()
  }

  async function logout() {

    await supabase.auth.signOut()

    setUser(null)
  }

  async function addRacket() {

    if (!imageFile) {
      alert('Chọn ảnh')
      return
    }

    const fileName =
      Date.now() + '-' + imageFile.name

    const { error: uploadError } =
      await supabase.storage
        .from('rackets')
        .upload(fileName, imageFile)

    if (uploadError) {
      alert('Upload lỗi')
      return
    }

    const imageUrl =
      `https://hkgmbpbnafzmjdiekhkz.supabase.co/storage/v1/object/public/rackets/${fileName}`

    const { error } = await supabase
      .from('rackets')
      .insert([
        {
          name,
          brand,
          price,
          condition,
          image: imageUrl
        }
      ])

    if (error) {
      alert(error.message)
      return
    }

    alert('Đăng vợt thành công 🎉')
  }

  if (!user) {

    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-100">

        <div className="bg-white p-8 rounded-3xl shadow-lg w-full max-w-md">

          <h1 className="text-4xl font-bold mb-8">
            Admin Login
          </h1>

          <div className="space-y-4">

            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              className="w-full border p-4 rounded-xl"
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              className="w-full border p-4 rounded-xl"
            />

            <button
              onClick={login}
              className="w-full bg-black text-white p-4 rounded-xl"
            >
              ĐĂNG NHẬP
            </button>

          </div>

        </div>

      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-100 p-6">

      <div className="max-w-xl mx-auto bg-white p-8 rounded-3xl shadow-lg">

        <div className="flex justify-between items-center mb-8">

          <h1 className="text-4xl font-bold">
            Admin Panel
          </h1>

          <button
            onClick={logout}
            className="bg-red-500 text-white px-4 py-2 rounded-xl"
          >
            Logout
          </button>

        </div>

        <div className="space-y-4">

          <input
            type="text"
            placeholder="Tên vợt"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border p-4 rounded-xl"
          />

          <input
            type="text"
            placeholder="Hãng"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="w-full border p-4 rounded-xl"
          />

          <input
            type="text"
            placeholder="Giá"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full border p-4 rounded-xl"
          />

          <input
            type="text"
            placeholder="Tình trạng"
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            className="w-full border p-4 rounded-xl"
          />

          <input
            type="file"
            onChange={(e) =>
              setImageFile(e.target.files[0])
            }
          />

          <button
            onClick={addRacket}
            className="w-full bg-black text-white p-4 rounded-xl"
          >
            THÊM VỢT
          </button>

        </div>

      </div>

    </main>
  )
}