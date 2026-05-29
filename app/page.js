
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

export default async function HomePage() {

  // =========================
  // GET DATA
  // =========================

  const { data: rackets } =
    await supabase
      .from('rackets')
      .select('*')
      .order('created_at', {
        ascending: false
      })

  return (

    <div className="min-h-screen bg-[#f8f8f5] text-black">

      {/* ========================= */}
      {/* HEADER */}
      {/* ========================= */}

      <header
        className="
          sticky
          top-0
          z-50
          bg-white/80
          backdrop-blur-xl
          border-b
        "
      >

        <div
          className="
            max-w-7xl
            mx-auto
            px-6
            py-5
            flex
            items-center
            justify-between
            gap-6
          "
        >

          {/* LOGO */}

          <div>

            <h1
              className="
                text-3xl
                font-black
                tracking-tight
              "
            >
              CHECK VỢT UY TÍN
            </h1>

            <p className="text-sm text-gray-500 mt-1">
              AI Check vợt cầu lông chính hãng
            </p>

          </div>

          {/* SEARCH */}

          <div className="flex-1 max-w-2xl">

            <input
              placeholder="Tìm kiếm vợt cầu lông..."
              className="
                w-full
                px-6
                py-4
                rounded-2xl
                bg-[#f3f3ef]
                border
                outline-none
              "
            />

          </div>

          {/* BUTTON */}

          <button
            className="
              px-6
              py-4
              rounded-2xl
              bg-black
              text-white
              font-semibold
            "
          >
            AI CHECK
          </button>

        </div>

      </header>

      {/* ========================= */}
      {/* HERO */}
      {/* ========================= */}

      <section
        className="
          max-w-7xl
          mx-auto
          px-6
          py-12
        "
      >

        <div
          className="
            bg-gradient-to-br
            from-white
            to-[#f1f1ec]
            rounded-[40px]
            border
            overflow-hidden
            grid
            lg:grid-cols-2
            items-center
            shadow-sm
          "
        >

          {/* LEFT */}

          <div className="p-10 lg:p-14 space-y-8">

            <div
              className="
                inline-flex
                items-center
                gap-2
                px-4
                py-2
                rounded-full
                bg-[#f5f5ef]
                border
                text-sm
              "
            >
              Hệ thống check vợt cầu lông uy tín
            </div>

            <div className="space-y-5">

              <h2
                className="
                  text-6xl
                  font-black
                  leading-none
                  tracking-tight
                "
              >
                CHECK
                <span className="text-[#b89b62]">
                  {' '}VỢT{' '}
                </span>
                UY TÍN
              </h2>

              <p
                className="
                  text-gray-600
                  text-lg
                  leading-8
                  max-w-xl
                "
              >
                Check thông số,
                giá hiện tại,
                AI tư vấn,
                so sánh vợt,
                phát hiện hàng fake,
                kiểm tra độ uy tín.
              </p>

            </div>

            {/* FEATURES */}

            <div
              className="
                grid
                grid-cols-2
                lg:grid-cols-5
                gap-4
              "
            >

              {[
                'Check vợt',
                'AI check',
                'Tư vấn',
                'So sánh',
                'Giá hiện tại'
              ].map((item) => (

                <div
                  key={item}
                  className="
                    bg-white
                    border
                    rounded-3xl
                    p-5
                    text-center
                    shadow-sm
                  "
                >

                  <div
                    className="
                      w-12
                      h-12
                      rounded-2xl
                      bg-[#f5f5ef]
                      mx-auto
                      mb-4
                    "
                  />

                  <h3 className="font-bold">
                    {item}
                  </h3>

                </div>

              ))}

            </div>

          </div>

          {/* RIGHT */}

          <div
            className="
              hidden
              lg:flex
              items-center
              justify-center
              p-10
            "
          >

            <img
              src="https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?q=80&w=1200&auto=format&fit=crop"
              className="
                h-[600px]
                object-contain
              "
            />

          </div>

        </div>

      </section>

      {/* ========================= */}
      {/* PRODUCTS */}
      {/* ========================= */}

      <section
        className="
          max-w-7xl
          mx-auto
          px-6
          pb-20
          space-y-8
        "
      >

        {/* TITLE */}

        <div
          className="
            flex
            items-center
            justify-between
          "
        >

          <h2
            className="
              text-4xl
              font-black
              tracking-tight
            "
          >
            DANH SÁCH VỢT
          </h2>

          <button
            className="
              px-5
              py-3
              rounded-2xl
              bg-white
              border
            "
          >
            Xem tất cả
          </button>

        </div>

        {/* GRID */}

        <div
          className="
            grid
            md:grid-cols-2
            lg:grid-cols-4
            gap-6
          "
        >

          {rackets?.map((item) => (

            <div
              key={item.id}
              className="
                bg-white
                border
                rounded-[32px]
                overflow-hidden
                shadow-sm
                hover:-translate-y-1
                transition-all
              "
            >

              {/* IMAGE */}

              <div
                className="
                  h-[320px]
                  bg-[#f6f6f2]
                  flex
                  items-center
                  justify-center
                  overflow-hidden
                  relative
                "
              >

                {item.image ? (

                  <img
                    src={item.image}
                    alt={item.name}
                    className="
                      h-[260px]
                      object-contain
                      transition-all
                      duration-300
                      hover:scale-105
                    "
                  />

                ) : (

                  <div
                    className="
                      flex
                      flex-col
                      items-center
                      justify-center
                      text-center
                      space-y-4
                    "
                  >

                    <div
                      className="
                        w-12
                        h-12
                        rounded-full
                        border-4
                        border-gray-300
                        border-t-black
                        animate-spin
                      "
                    />

                    <div>

                      <p className="font-semibold text-gray-700">
                        Đang tải ảnh
                      </p>

                      <p className="text-sm text-gray-400 mt-1">
                        Hình ảnh sẽ cập nhật sớm
                      </p>

                    </div>

                  </div>

                )}

              </div>

              {/* CONTENT */}

              <div className="p-6 space-y-4">

                {/* BRAND */}

                <span
                  className="
                    px-3
                    py-1
                    rounded-full
                    bg-[#f5f5ef]
                    text-sm
                    inline-block
                  "
                >
                  {item.brand || 'Unknown'}
                </span>

                {/* NAME */}

                <h3
                  className="
                    text-2xl
                    font-bold
                    leading-8
                  "
                >
                  {item.name}
                </h3>

                {/* DESCRIPTION */}

                <p
                  className="
                    text-gray-500
                    text-sm
                    leading-7
                    line-clamp-3
                  "
                >
                  {item.description ||
                    'Đang cập nhật thông tin sản phẩm'}
                </p>

                {/* PRICE */}

                <div
                  className="
                    flex
                    items-center
                    justify-between
                  "
                >

                  <div>

                    <p className="text-sm text-gray-500">
                      Giá hiện tại
                    </p>

                    <h4
                      className="
                        text-2xl
                        font-black
                        mt-1
                      "
                    >
                      {item.price
                        ? Number(item.price)
                            .toLocaleString() + 'đ'
                        : 'Liên hệ'}
                    </h4>

                  </div>

                  <div className="text-right">

                    <p className="text-sm text-gray-500">
                      Tình trạng
                    </p>

                    <h4
                      className="
                        text-lg
                        font-bold
                        mt-1
                      "
                    >
                      {item.condition || 'new'}
                    </h4>

                  </div>

                </div>

                {/* BUTTON */}

                <button
                  className="
                    w-full
                    py-4
                    rounded-2xl
                    bg-black
                    text-white
                    font-semibold
                    hover:opacity-90
                    transition-all
                  "
                >
                  Check ngay
                </button>

              </div>

            </div>

          ))}

        </div>

      </section>

    </div>
  )
}

