import express from 'express'
import { PrismaClient } from '@prisma/client'

const app = express()
const prisma = new PrismaClient()

app.use(express.json())

// --------------------- USERS ---------------------

// POST - criar User
app.post('/users', async (req, res) => {
  try {
    const { email, name } = req.body
    const user = await prisma.user.create({
      data: { email, name }
    })
    res.status(201).json(user)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

// GET - listar todos os Users
app.get('/users', async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      include: { store: true }
    })
    res.json(users)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

// GET - buscar User por id
app.get('/users/:id', async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: Number(req.params.id) },
      include: { store: true }
    })
    if (!user) return res.status(404).json({ error: 'Usuário não encontrado' })
    res.json(user)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

// PUT - atualizar User
app.put('/users/:id', async (req, res) => {
  try {
    const { email, name } = req.body
    const user = await prisma.user.update({
      where: { id: Number(req.params.id) },
      data: { email, name }
    })
    res.json(user)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

// DELETE - remover User
app.delete('/users/:id', async (req, res) => {
  try {
    await prisma.user.delete({
      where: { id: Number(req.params.id) }
    })
    res.json({ message: 'Usuário removido com sucesso' })
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

// --------------------- STORES ---------------------

app.post('/stores', async (req, res) => {
  try {
    const { name, userId } = req.body
    const store = await prisma.store.create({
      data: { name, userId: Number(userId) }
    })
    res.status(201).json(store)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

app.get('/stores/:id', async (req, res) => {
  try {
    const store = await prisma.store.findUnique({
      where: { id: Number(req.params.id) },
      include: { user: true, products: true }
    })
    if (!store) return res.status(404).json({ error: 'Loja não encontrada' })
    res.json(store)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

app.put('/stores/:id', async (req, res) => {
  try {
    const { name } = req.body
    const store = await prisma.store.update({
      where: { id: Number(req.params.id) },
      data: { name }
    })
    res.json(store)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

app.delete('/stores/:id', async (req, res) => {
  try {
    await prisma.store.delete({
      where: { id: Number(req.params.id) }
    })
    res.json({ message: 'Loja removida com sucesso' })
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

// --------------------- PRODUCTS ---------------------

app.post('/products', async (req, res) => {
  try {
    const { name, price, storeId } = req.body
    const product = await prisma.product.create({
      data: { name, price: Number(price), storeId: Number(storeId) }
    })
    res.status(201).json(product)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

app.get('/products', async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: { store: { include: { user: true } } }
    })
    res.json(products)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

app.put('/products/:id', async (req, res) => {
  try {
    const { name, price } = req.body
    const product = await prisma.product.update({
      where: { id: Number(req.params.id) },
      data: { name, price: Number(price) }
    })
    res.json(product)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

app.delete('/products/:id', async (req, res) => {
  try {
    await prisma.product.delete({
      where: { id: Number(req.params.id) }
    })
    res.json({ message: 'Produto removido com sucesso' })
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

// --------------------- DEBUG ROTAS ---------------------
// deixe este bloco DEPOIS de registrar TODAS as rotas acima
console.log('Rotas registradas:')
const router = app._router
if (!router?.stack) {
  console.warn('Nenhuma rota registrada (ou _router ainda não está disponível).')
} else {
  router.stack.forEach((layer) => {
    if (layer.route?.path) {
      const methods = Object.keys(layer.route.methods)
        .map((m) => m.toUpperCase())
        .join(', ')
      console.log(`${methods} ${layer.route.path}`)
    } else if (layer.name === 'router' && layer.handle?.stack) {
      layer.handle.stack.forEach((h) => {
        if (h.route?.path) {
          const methods = Object.keys(h.route.methods)
            .map((m) => m.toUpperCase())
            .join(', ')
          console.log(`${methods} ${h.route.path}`)
        }
      })
    }
  })
}

// --------------------- SERVIDOR ---------------------
const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`)
})

// --------------------- PRISMA - FECHAR CONEXÃO ---------------------
process.on('SIGINT', async () => {
  await prisma.$disconnect()
  process.exit(0)
})
process.on('SIGTERM', async () => {
  await prisma.$disconnect()
  process.exit(0)
})