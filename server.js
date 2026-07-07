const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 5001;

// Database yaalii (Ammatti namoota haaraa ofumaan itti daballa)
let taxpayersDb = {
  "123456789": { name: "Dany Tech PLC", tin: "123456789", annualRevenue: 500000, taxPaid: 0 },
  "987654321": { name: "Chala Grocery", tin: "987654321", annualRevenue: 200000, taxPaid: 15000 }
};

// 1. Route: TIN Sakatta'uu
app.post('/api/taxpayer', (req, res) => {
  const { tin } = req.body;
  const taxpayer = taxpayersDb[tin];
  
  if (taxpayer) {
    const calculatedTax = taxpayer.annualRevenue * 0.15;
    const balanceDue = calculatedTax - taxpayer.taxPaid;
    
    res.json({
      success: true,
      name: taxpayer.name,
      tin: taxpayer.tin,
      annualRevenue: taxpayer.annualRevenue,
      taxPaid: taxpayer.taxPaid,
      balanceDue: balanceDue
    });
  } else {
    res.status(404).json({ success: false, message: "TIN not found! Please register this taxpayer first." });
  }
});

// 2. Route: Daldalaa Haaraa Galmeessuu (NAMA BAAYYEE DABALUUF)
app.post('/api/register', (req, res) => {
  const { name, tin, annualRevenue } = req.body;

  if (!name || !tin || !annualRevenue) {
    return res.status(400).json({ success: false, message: "Please fill all fields!" });
  }

  if (taxpayersDb[tin]) {
    return res.status(400).json({ success: false, message: "This TIN number is already registered!" });
  }

  // Database keessatti daldalaa haaraa galmeessuu
  taxpayersDb[tin] = {
    name: name,
    tin: tin,
    annualRevenue: Number(annualRevenue),
    taxPaid: 0
  };

  res.json({ success: true, message: `Taxpayer ${name} registered successfully under TIN ${tin}!` });
});

// 3. Route: Kaffaltii Raawwachuu
app.post('/api/pay-tax', (req, res) => {
  const { tin, amount } = req.body;
  if (taxpayersDb[tin]) {
    taxpayersDb[tin].taxPaid += Number(amount);
    res.json({ success: true, message: `Payment of Birr ${amount} processed successfully!` });
  } else {
    res.status(400).json({ success: false, message: "An error occurred." });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});