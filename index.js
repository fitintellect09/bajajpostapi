const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
dotenv.config();


dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const isDigits = (s) => typeof s === "string" && /^[0-9]+$/.test(s);
const isAlpha = (s) => typeof s === "string" && /^[A-Za-z]+$/.test(s);

function buildUserId() {
  const full = (process.env.FULL_NAME || "john doe").trim().toLowerCase().replace(/\s+/g, "_");
  const dob = (process.env.DOB_DDMMYYYY || "17091999").trim();
  return `${full}_${dob}`;
}

function reverseAlternatingCaps(allLetters) {
  const chars = allLetters.split("").reverse();
  return chars.map((ch, idx) => (idx % 2 === 0 ? ch.toUpperCase() : ch.toLowerCase())).join("");
}

app.post("/bfhl", (req, res) => {
  try {
    const payload = req.body || {};
    if (!Array.isArray(payload.data)) {
      return res.status(200).json({
        is_success: false,
        user_id: buildUserId(),
        email: process.env.EMAIL || "your_email@example.com",
        roll_number: process.env.ROLL_NUMBER || "YOUR_ROLL",
        odd_numbers: [],
        even_numbers: [],
        alphabets: [],
        special_characters: [],
        sum: "0",
        concat_string: "",
        error: "Invalid payload: 'data' must be an array."
      });
    }

    const data = payload.data;
    const odd_numbers = [];
    const even_numbers = [];
    const alphabets = [];
    const special_characters = [];

    let sum = 0n;
    let allAlphaChars = "";

    for (const item of data) {
      const s = String(item);

      if (isDigits(s)) {
        const val = BigInt(s);
        sum += val;
        if (val % 2n === 0n) {
          even_numbers.push(s);
        } else {
          odd_numbers.push(s);
        }
      } else if (isAlpha(s)) {
        alphabets.push(s.toUpperCase());
        allAlphaChars += s;
      } else {
        special_characters.push(s);
      }
    }

    const concat_string = reverseAlternatingCaps(allAlphaChars);

    return res.status(200).json({
      is_success: true,
      user_id: buildUserId(),
      email: process.env.EMAIL || "your_email@example.com",
      roll_number: process.env.ROLL_NUMBER || "YOUR_ROLL",
      odd_numbers,
      even_numbers,
      alphabets,
      special_characters,
      sum: sum.toString(),
      concat_string
    });
  } catch (err) {
    return res.status(200).json({
      is_success: false,
      user_id: buildUserId(),
      email: process.env.EMAIL || "your_email@example.com",
      roll_number: process.env.ROLL_NUMBER || "YOUR_ROLL",
      odd_numbers: [],
      even_numbers: [],
      alphabets: [],
      special_characters: [],
      sum: "0",
      concat_string: "",
      error: "Something went wrong processing the request."
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`BFHL API running on port ${PORT}`);
});
