const CryptoJS = require("crypto-js");
const ENCRYPTION_KEY = "HACKATHON_SECRET_KEY_123"; // Use .env in production

exports.encrypt = (text) => CryptoJS.AES.encrypt(text, ENCRYPTION_KEY).toString();
exports.decrypt = (cipher) => {
    const bytes = CryptoJS.AES.decrypt(cipher, ENCRYPTION_KEY);
    return bytes.toString(CryptoJS.enc.Utf8);
};