const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const passportLocalMongoose = require("passport-local-mongoose");

const userSchema = new Schema({
    email: {
        type: String,
        required: true
    },
});

// Explicitly pass the .default property where the function hides
userSchema.plugin(passportLocalMongoose.default);

module.exports = mongoose.model('User', userSchema);