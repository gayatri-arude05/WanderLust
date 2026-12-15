const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware.js");

const userController = require("../controllers/users.js");
// ==========================================
// 1. SIGNUP ROUTES (साइनअप मार्ग)
// ==========================================

router.route("/signup")
   .get( userController.renderSignupForm)
   .post(wrapAsync(userController.signup));







// ==========================================
// 2. LOGIN ROUTES (लॉगिन मार्ग)
// ==========================================

// GET route: जो लॉगिनचा फॉर्म दाखवेल (हा कोड फिक्स करण्यासाठी गरजेचा आहे)
router.get("/login", userController.renderLoginForm);

// POST route: जो लॉगिन डेटा व्हेरीफाय करेल आणि रिडायरेक्ट करेल
router.post(
    "/login", 
    saveRedirectUrl, // तुमचा सेव्ह रिडायरेक्ट मिडलवेअर
    passport.authenticate("local", { 
        failureRedirect: "/login", 
        failureFlash: true, 
    }), 
    userController.login
);

// ==========================================
// 3. LOGOUT ROUTE (लॉगआऊट मार्ग)
// ==========================================
router.get("/logout", userController.logout);

module.exports = router;