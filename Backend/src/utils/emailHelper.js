// utils/emailHelper.js
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: "buybee.info@gmail.com",
        pass: "bubofvwyrnjxdhwt",
    },
    tls: {
        rejectUnauthorized: false  // ✅ Ovo rešava SSL problem
    }
});

const sendEmail = async ({ to, subject, text, html }) => {
    console.log("🔄 Pokušavam da pošaljem mejl na:", to);
    try {
        await transporter.sendMail({
            from: '"BuyBee Shop" <buybee.info@gmail.com>',
            to,
            subject,
            text,
            html,
        });
        console.log("✅ Email uspešno poslat na:", to);
    } catch (err) {
        console.error("❌ Greška prilikom slanja mejla:", err.message);
        console.error("Detalji:", err);
    }
};

module.exports = { sendEmail };