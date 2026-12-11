const express = require("express")
const path = require("path")
const cookieParser = require("cookie-parser")




const app = express()


app.use(express.json())
app.use(cookieParser())
app.use(express.static(path.join(__dirname, "..", "public")))

/**
 * - Routes required
 */
const authRouter = require("./routes/auth.routes")
const accountRouter = require("./routes/account.routes")
const transactionRoutes = require("./routes/transaction.routes")


/**
 * - User Routers
 */

// Health check endpoint (moved from "/" so static frontend is served at root)
app.get("/health", (req, res) => {
    res.send("Ledger Service is Up and Running")

})

app.use("/api/auth", authRouter)
app.use("/api/accounts", accountRouter)
app.use("/api/transaction", transactionRoutes)





module.exports = app