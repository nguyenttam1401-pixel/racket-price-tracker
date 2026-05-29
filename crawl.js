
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

  if (text.includes('vnb')) {
    return 'VNB'
  }

  return 'Other'

}

// ========================
// CLEAN TEXT
// ========================

function cleanText(text = '') {

  return text
    .replace(/\s+/g, ' ')
    .replace(/Thu gọn/gi, '')
    .trim()

}

// ========================
// UPLOAD IMAGE
// ========================

async function uploadImageToSupabase(imageUrl) {

  try {

    if (!imageUrl) return ''

    console.log('Đang upload ảnh...')

    const response =
      await axios({
        url: imageUrl,
        responseType: 'arraybuffer'
      })

    const buffer =
      response.data

    // extension

    let extension = 'jpg'

    if (imageUrl.includes('.png')) {
      extension = 'png'
    }

    if (imageUrl.includes('.webp')) {
      extension = 'webp'
    }

    // filename

    const fileName =
      `racket-${Date.now()}.${extension}`

    // upload

    const { error } =
      await supabase.storage
        .from('rackets')
        .upload(
          fileName,
          buffer,
          {
            contentType:
              `image/${extension}`,
            upsert: true
          }
        )

    if (error) {

      console.log(
        'Upload lỗi:'
      )

      console.log(error.message)

      return imageUrl

    }

    // public url

    const {
      data: publicUrlData
    } =
      supabase.storage
        .from('rackets')
        .getPublicUrl(fileName)

    console.log(
      'Upload ảnh OK'
    )

    return publicUrlData.publicUrl

  } catch (err) {

    console.log(
      'Upload ảnh thất bại'
    )

    console.log(err.message)

    return imageUrl

  }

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
    await browser.newPage({

      userAgent:
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122 Safari/537.36'

    })

  // ========================
  // TOTAL PAGE
  // ========================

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
        waitUntil: 'domcontentloaded',
        timeout: 60000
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
              '.col-6.col-md-3'
            )

          products.forEach((item) => {

            const a =
              item.querySelector('a')

            if (!a) return

            const href =
              a.href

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
            waitUntil: 'domcontentloaded',
            timeout: 60000
          })

          await productPage.waitForTimeout(5000)

          // ========================
          // SCRAPE
          // ========================

          const racket =
            await productPage.evaluate(() => {

              // ========================
              // NAME
              // ========================

              const name =
                document.querySelector('h1')
                  ?.innerText
                  ?.trim() || ''

              // ========================
              // PRICE
              // ========================

              const priceText =
                document.querySelector('.price')
                  ?.innerText || ''

              const price = Number(
                priceText.replace(/[^0-9]/g, '')
              )

              // ========================
              // IMAGE
              // ========================

              let image = ''

              const imageElement =
                document.querySelector(
                  '.fotorama__stage img'
                )

              if (imageElement) {

                image =
                  imageElement.src ||
                  imageElement.getAttribute('src') ||
                  ''

              }

              // fallback

              if (!image) {

                const fallback =
                  document.querySelector(
                    '.gallery-placeholder img'
                  )

                if (fallback) {

                  image =
                    fallback.src ||
                    fallback.getAttribute('src') ||
                    ''

                }

              }

              // ========================
              // MAIN CONTENT
              // ========================

              let bodyText = ''

              const contentElement =
                document.querySelector(
                  '.product.attribute.description'
                )

              if (contentElement) {

                bodyText =
                  contentElement.innerText

              } else {

                bodyText =
                  document.body.innerText || ''

              }

              // remove dư

              bodyText =
                bodyText
                  .split('Đánh giá & nhận xét')[0]
                  .split('Sản phẩm liên quan')[0]
                  .split('Có thể bạn sẽ thích')[0]
                  .split('ĐANG CÓ HÀNG TẠI')[0]
                  .trim()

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

              }

              // ========================
              // SPECS
              // ========================

              let specs = ''

              const specsMatch =
                bodyText.match(
                  /2\.\s*Thông số kỹ thuật[\s\S]*?(?=3\.\s*Công nghệ|4\.\s*Đối tượng|$)/i
                )

              if (specsMatch) {

                specs =
                  specsMatch[0]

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

              }

              return {

                name,

                price,

                image,

                description,

                specs,

                technology,

                suitable_for

              }

            })

          // ========================
          // CLEAN TEXT
          // ========================

          racket.description =
            cleanText(racket.description)

          racket.specs =
            cleanText(racket.specs)

          racket.technology =
            cleanText(racket.technology)

          racket.suitable_for =
            cleanText(racket.suitable_for)

          // ========================
          // VALIDATE
          // ========================

          if (!racket.name) {

            console.log(
              'Không lấy được tên'
            )

            continue

          }

          // ========================
          // BRAND
          // ========================

          racket.brand =
            detectBrand(racket.name)

          racket.condition =
            'new'

          console.log(racket)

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

          // ========================
          // UPSERT DATABASE
          // ========================

          const { error } =
            await supabase
              .from('rackets')
              .upsert(
                [racket],
                {
                  onConflict: 'name'
                }
              )

          if (error) {

            console.log(
              'Supabase lỗi:'
            )

            console.log(error.message)

          } else {

            console.log(
              'Đã lưu Supabase'
            )

          }

        } catch (err) {

          console.log(
            'Lỗi product:'
          )

          console.log(err.message)

        } finally {

          await productPage.close()

        }

      }

    } catch (err) {

      console.log(
        'Lỗi page:'
      )

      console.log(err.message)

    }

  }

  await browser.close()

  console.log('DONE')

}

// ========================
// RUN
// ========================

crawlVNB()

