const accountModel = require("../models/account.model");


/**
 * - Create a Controller
 */

async function createAccountController(req, res) {

    const user = req.user;

    const account = await accountModel.create({
        user: user._id, 
    })

    res.status(201).json({
        account
    })
    
}


async function getUserAccountsController(req, res) {
    const accounts = await accountModel.find({ user: req.user._id });

    res.status(200).json({
        accounts
    })
    
}


async function getAccountBalanceController(req, res){
    const { accountID } = req.params;


    const account = await accountModel.findOne({
        _id: accountID,
        user: req.user._id
    })

    if(!account) {
        return res.status(404).json({
            message: "Account Not Found"
        })
    }

    const balance = await account.getBalance();

    res.status(200).json({
        accountID: account._id,
        balance: balance
    })



}



module.exports = {
    createAccountController,
    getUserAccountsController,
    getAccountBalanceController
}
