import express from 'express'
import cors from 'cors'
import { pipeline } from '@xenova/transformers'

const app = express()
app.use(cors())
app.use(express.json())

let generator = null

// инициализация пайплайна при первом запросе
async function getGenerator(progress_callback = null) {
  if (!generator) {
    try {
      console.log('Загружаем модель...')
      generator = await pipeline('text-generation', 'Xenova/distilgpt2', { progress_callback })
      console.log('Model ready!')
    } catch (err) {
      console.log(err.message)
    }
  }
  return generator
}

// endpoint для генерации текста
app.post('/generate', async (req, res) => {
  try {
    const { prompt } = req.body
    const gen = await getGenerator(x => console.log(x))
    const result = await gen(prompt, {
      max_new_tokens: 50,
      do_sample: true,
      top_k: 5,
    })

    res.json({ text: result[0].generated_text })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

const PORT = 3000
app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на http://localhost:${PORT}`)
})
