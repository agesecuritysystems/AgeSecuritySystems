import "dotenv/config"

import createServer from "./app.js"

const PORT = Number(process.env.PORT) || 5000

const app = createServer()

app.listen(PORT, () => {
 console.log(`Server running at http://localhost:${PORT}`);
    
})



