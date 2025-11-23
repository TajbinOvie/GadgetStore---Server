const express = require('express')
const cors = require('cors')
const app = express()
const port = 5000

// middleware
app.use(cors())
app.use(express.json())

app.get('/', (req, res) => {
  res.send('Server is running fine')
})

app.listen(port, () => {
  console.log(`gadget stores server is listining on port ${port}`)
})
