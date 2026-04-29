const express = require("express")
const app = express()
const DayData = require('./models/daydata')
const cors = require('cors')

const PORT = process.env.PORT || 5000
const origin = process.env.ORIGIN

app.use(express.urlencoded({ extended: true }))
app.use(express.json())
app.use(cors({
    origin: origin,
    methods: "GET, POST, PUT, DELETE, PATCH, HEAD",
    credentials: true
}))

app.get("/today", async (req, res) => {
  try {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const data = await DayData.find({
      date: { $gte: start, $lte: end },
    });
    
    let fertile = 0, infertile = 0;

    data.forEach(d => {
      fertile += d.fertile_no;
      infertile += d.infertile_no;
    });

    res.json({
      fertile,
      infertile,
      total: fertile + infertile,
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ✅ 2. SPECIFIC DATE (default = today)
app.get("/bydate", async (req, res) => {
  try {
    const inputDate = req.query.date
      ? new Date(req.query.date)
      : new Date();

    const start = new Date(inputDate.setHours(0, 0, 0, 0));
    const end = new Date(inputDate.setHours(23, 59, 59, 999));

    const data = await DayData.find({
      date: { $gte: start, $lte: end },
    });

    let fertile = 0, infertile = 0;

    data.forEach(d => {
      fertile += d.fertile_no;
      infertile += d.infertile_no;
    });

    res.json({
      fertile,
      infertile,
      total: fertile + infertile,
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ✅ 3. FROM DATE → TODAY (GRAPH DATA)
app.get("/range", async (req, res) => {
  try {
    const fromDate = new Date(req.query.from);

    const start = new Date(fromDate.setHours(0, 0, 0, 0));
    const end = new Date(); // till now

    const data = await DayData.find({
      date: { $gte: start, $lte: end },
    }).sort({ date: 1 });

    const labels = [];
    const fertileArr = [];
    const infertileArr = [];
    const totalArr = [];

    data.forEach(d => {
      labels.push(new Date(d.date).toLocaleDateString());
      fertileArr.push(d.fertile_no);
      infertileArr.push(d.infertile_no);
      totalArr.push(d.fertile_no + d.infertile_no);
    });

    res.json({
      labels,
      fertileArr,
      infertileArr,
      totalArr,
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/update", async (req, res) => {
    const { address } = req.body

    try {
        if (!address || typeof address !== "string") {
            return res.status(400).json({ result: null })
        }

        const user = await DayData.findOne({ date: address }).lean()

        if (user) {
            return res.json({ result: true })
        }

        return res.json({ result: false })

    } catch (error) {
        console.error("Error checking address:", error)
        return res.status(500).json({ result: null })
    }
})

app.listen(PORT, () => console.log(`Server running on ${PORT}`))