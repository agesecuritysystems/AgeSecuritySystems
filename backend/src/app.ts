import express, { type Application } from "express"
import { authHandler } from "./modules/auth/auth.routes"
import cors from "cors"


const createServer = (): Application => {
    const app = express()

    app.use(
        cors({
            origin: process.env.CLIENT_URL,
            credentials: true
        })
    )
// better auth handler - must be before express.json()
app.all("/api.auth/{*any}", authHandler)    

    app.use(express.json());
    app.get("/", (_req, res) => {
        res.send("Server is running")
    });

    app.get("/api/v1/health", (_req, res) => {
        res.status(200).json({
            success: true,
            message: "Server is running very fast (👉ﾟヮﾟ)👉"
        })
    });

    //  app.use("/api/v1/auth", authRoutes)

    return app
}

export default createServer











