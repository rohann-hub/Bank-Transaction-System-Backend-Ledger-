const express = require("express")
const authMiddleware = require("../middleware/auth.middleware")
const accountController = require("../controllers/account.controller")
const router = express.Router()



/**
 * - POST / api/accounts/
 * - Create a new account.
 * - Protected route
 */

router.post("/", authMiddleware.authMiddleware, accountController.createAccountController)


/**
 * - GET /api/accounts/
 * - Get all accounts of the logged-in user
 * - Protected Route
 */
router.get("/", authMiddleware.authMiddleware, accountController.getUserAccountsController)


/**
 * - GET /api/accounts/balance:account ID
 */

router.get("/balance/:accountID", authMiddleware.authMiddleware, accountController.getAccountBalanceController )

/**
 * - DELETE /api/accounts/:accountID
 * - Delete or close an account after password & zero-balance verification
 */
router.delete("/:accountID", authMiddleware.authMiddleware, accountController.deleteAccountController)

module.exports = router