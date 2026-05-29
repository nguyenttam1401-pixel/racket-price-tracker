
import { chromium } from 'playwright'
import dotenv from 'dotenv'
import { createClient } from '@supabase/supabase-js'
import axios from 'axios'

dotenv.config({ path: '.env.local' })

// ========================
// SUPABASE
// ========================

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

// ========================
// AUTO SCROLL
// ========================

async function autoScroll(page) {
  await page.evaluate(async () => {
    await new Promise((resolve) => {

      let totalHeight = 0
      const distance = 500

      const timer = setInterval(() => {

        const scrollHeight =
          document.body.scrollHeight

        window.scrollBy(0, distance)

        totalHeight += distance

        if (totalHeight >= scrollHeight) {

          clearInterval(timer)
          resolve()

        }

      }, 300)

    })
  })
}

// ========================
// UPLOAD IMAGE
// ========================

async function uploadImageToSupabase(imageUrl) {

  try {

    if (!imageUrl) return ''

    console.log('Đang upload ảnh...')

    // DOWNLOAD IMAGE
    const response = await axios({
      url: imageUrl,
      responseType: 'arraybuffer'
    })

    const buffer = response.data

    // FILE NAME
    const fileName =
      `racket-${Date.now()}.jpg`

    // UPLOAD
    const { error } =
      await supabase.storage
        .from('rackets')
        .upload(
          fileName,
          buffer,
          {
            contentType: 'image/jpeg',
            upsert: true
          }
        )

    if (error) {

      console.log('Upload lỗi:')
      console.log(error.message)

      return imageUrl
    }

    // PUBLIC URL
    const {
      data: publicUrlData
    } =
      supabase.storage
        .from('rackets')
        .getPublicUrl(fileName)

    console.log('Upload ảnh thành công')

    return publicUrlData.publicUrl

  } catch (err) {

    console.log('Upload ảnh thất bại')
    console.log(err.message)

    return imageUrl
  }
}

// ========================
// DETECT BRAND
// ========================

function detectBrand(name) {

  const text =
    name.toLowerCase()

  if (text.includes('yonex')) {
    return 'Yonex'
  }

  if (text.includes('lining')) {
    return 'Lining'
  }

  if (text.includes('victor')) {
    return 'Victor'
  }

  if (text.includes('mizuno')) {
    return 'Mizuno'
  }

  if (text.includes('apacs')) {
    return 'Apacs'
  }

  if (text.includes('kumpoo')) {
    return 'Kumpoo'
  }

  if (text.includes('felet')) {
    return 'Felet'
  }

  if (text.includes('vs')) {
    return 'VS'
  }

  return 'Other'
}

// ========================
// MAIN
// ========================

async function crawlVNB() {

  const browser =
    await chromium.launch({
      headless: false
    })

  const page =
    await browser.newPage()

  const totalPages = 10

  // ========================
  // LOOP PAGE
  // ========================

  for (
    let currentPage = 1;
    currentPage <= totalPages;
    currentPage++
  ) {

    try {

      console.log('====================')
      console.log('TRANG:', currentPage)

      const url =
        `https://shopvnb.com/vot-cau-long.html?page=${currentPage}`

      await page.goto(url, {
        waitUntil: 'networkidle'
      })

      await page.waitForTimeout(5000)

      await autoScroll(page)

      // ========================
      // GET LINKS
      // ========================

      const productLinks =
        await page.evaluate(() => {

          const arr = []

          const products =
            document.querySelectorAll(
              '.category-products .row .col-6.col-md-3'
            )

          products.forEach((item) => {

            const a =
              item.querySelector('a')

            if (!a) return

            const href = a.href

            if (
              href &&
              href.includes('/vot-cau-long-')
            ) {

              arr.push(href)

            }

          })

          return [...new Set(arr)]

        })

      console.log(
        'Tìm thấy:',
        productLinks.length
      )

      // ========================
      // LOOP PRODUCT
      // ========================

      for (const link of productLinks) {

        const productPage =
          await browser.newPage()

        try {

          console.log('----------------')
          console.log(link)

          await productPage.goto(link, {
            waitUntil: 'networkidle'
          })

          await productPage.waitForTimeout(4000)

          // ========================
          // SCRAPE DATA
          // ========================

          const racket =
            await productPage.evaluate(() => {

              // NAME
              const name =
                document.querySelector('h1')
                  ?.innerText
                  ?.trim() || ''

              // PRICE
              const priceText =
                document.querySelector('.price')
                  ?.innerText || ''

              const price = Number(
                priceText.replace(/[^0-9]/g, '')
              )

              // IMAGE
              const image =
                document.querySelector(
                  '.fotorama__img'
                )?.src || ''

              // MAIN CONTENT
              const article =
                document.querySelector(
                  '.product-content'
                )

              const bodyText =
                article?.innerText || ''

              // ========================
              // DESCRIPTION
              // ========================

              let description = ''

              const introMatch =
                bodyText.match(
                  /1\.\s*Giới thiệu[\s\S]*?(?=2\.\s*Thông số|$)/i
                )

              if (introMatch) {

                description =
                  introMatch[0]
                    .replace(/\s+/g, ' ')
                    .trim()

              }

              // ========================
              // SPECS
              // ========================

              let specs = ''

              const specsMatch =
                bodyText.match(
                  /2\.\s*Thông số kỹ thuật[\s\S]*?(?=3\.\s*Công nghệ|$)/i
                )

              if (specsMatch) {

                specs =
                  specsMatch[0]
                    .replace(/\s+/g, ' ')
                    .trim()

              }

              // ========================
              // TECHNOLOGY
              // ========================

              let technology = ''

              const techMatch =
                bodyText.match(
                  /3\.\s*Công nghệ[\s\S]*?(?=4\.\s*Đối tượng|$)/i
                )

              if (techMatch) {

                technology =
                  techMatch[0]
                    .replace(/\s+/g, ' ')
                    .trim()

              }

              // ========================
              // SUITABLE FOR
              // ========================

              let suitable_for = ''

              const suitableMatch =
                bodyText.match(
                  /4\.\s*Đối tượng[\s\S]*$/i
                )

              if (suitableMatch) {

                suitable_for =
                  suitableMatch[0]
                    .replace(/\s+/g, ' ')
                    .trim()

              }

              return {

                name,

                price,

                image,

                description,

                specs,

                technology,

                suitable_for,

                brand:
                  detectBrand(name),

                condition: 'new'
              }

            })

          // ========================
          // VALIDATE
          // ========================

          if (!racket.name) {

            console.log('Không có tên')

            await productPage.close()

            continue
          }

          // ========================
          // UPLOAD IMAGE
          // ========================

          if (racket.image) {

            const uploadedImage =
              await uploadImageToSupabase(
                racket.image
              )

            racket.image =
              uploadedImage
          }

          console.log(racket)

          // ========================
          // INSERT SUPABASE
          // ========================

          const { error } =
            await supabase
              .from('rackets')
              .insert([racket])

          if (error) {

            console.log('Supabase lỗi:')
            console.log(error.message)

          } else {

            console.log('Đã lưu Supabase')

          }

        } catch (err) {

          console.log('Lỗi product:')
          console.log(err.message)

        } finally {

          await productPage.close()

        }

      }

    } catch (err) {

      console.log('Lỗi page:')
      console.log(err.message)

    }

  }

  await browser.close()

  console.log('DONE')
}

// RUN
crawlVNB()

