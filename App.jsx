import React, { useState } from 'react';

function App() {
  const [tin, setTin] = useState('');
  const [taxpayerData, setTaxpayerData] = useState(null);
  const [error, setError] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // States for Registration Form
  const [regName, setRegName] = useState('');
  const [regTin, setRegTin] = useState('');
  const [regRevenue, setRegRevenue] = useState('');
  const [regSuccess, setRegSuccess] = useState('');
  const [regError, setRegError] = useState('');

  // 1. Search Taxpayer
  const handleCheckBalance = async (e) => {
    e.preventDefault();
    setError(''); setTaxpayerData(null); setSuccessMsg('');

    try {
      const response = await fetch('http://localhost:5001/api/taxpayer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tin })
      });
      const data = await response.json();
      if (data.success) { setTaxpayerData(data); } 
      else { setError(data.message); }
    } catch (err) {
      setError("Connection error! Please check the server.");
    }
  };

  // 2. Register New Taxpayer (Nama Haaraa Galmeessuu)
  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError(''); setRegSuccess('');

    try {
      const response = await fetch('http://localhost:5001/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: regName, tin: regTin, annualRevenue: regRevenue })
      });
      const data = await response.json();

      if (data.success) {
        setRegSuccess(data.message);
        setRegName(''); setRegTin(''); setRegRevenue('');
      } else {
        setRegError(data.message);
      }
    } catch (err) {
      setRegError("Registration failed due to connection error.");
    }
  };

  // 3. Tax Payment
  const handlePayTax = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:5001/api/pay-tax', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tin, amount: payAmount })
      });
      const data = await response.json();
      if (data.success) {
        setSuccessMsg(data.message);
        const res = await fetch('http://localhost:5001/api/taxpayer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tin })
        });
        const updatedData = await res.json();
        setTaxpayerData(updatedData);
        setPayAmount('');
      }
    } catch (err) { alert("Payment failed!"); }
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', backgroundColor: '#f4f6f9', minHeight: '100vh', margin: 0, paddingBottom: '40px' }}>
      <header style={{ backgroundColor: '#003366', color: 'white', padding: '30px 20px', textAlign: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '32px' }}>Ministry of Revenues Portal</h1>
        <p style={{ margin: '5px 0 0 0', color: '#ccc' }}>Automated Taxpayer & Revenue Management System</p>
      </header>

      <main style={{ padding: '30px', maxWidth: '1100px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
        
        {/* SECTION 1: REGISTER NEW TAXPAYER */}
        <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '8px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)' }}>
          <h3 style={{ color: '#003366', marginTop: 0 }}>Register New Taxpayer (Seera Guutuuf)</h3>
          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <input type="text" placeholder="Business / Taxpayer Name" value={regName} onChange={(e) => setRegName(e.target.value)} style={{ padding: '10px', border: '1px solid #ccc', borderRadius: '5px' }} required />
            <input type="text" placeholder="Assign New TIN (e.g., 555666777)" value={regTin} onChange={(e) => setRegTin(e.target.value)} style={{ padding: '10px', border: '1px solid #ccc', borderRadius: '5px' }} required />
            <input type="number" placeholder="Annual Revenue (Birr)" value={regRevenue} onChange={(e) => setRegRevenue(e.target.value)} style={{ padding: '10px', border: '1px solid #ccc', borderRadius: '5px' }} required />
            <button type="submit" style={{ backgroundColor: '#28a745', color: 'white', border: 'none', padding: '12px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>Register Taxpayer</button>
          </form>
          {regError && <p style={{ color: 'red', marginTop: '10px' }}>⚠️ {regError}</p>}
          {regSuccess && <p style={{ color: 'green', marginTop: '10px' }}>✅ {regSuccess}</p>}
        </div>

        {/* SECTION 2: SEARCH & PAY TAX */}
        <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '8px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)' }}>
          <h3 style={{ color: '#003366', marginTop: 0 }}>Taxpayer Clearance & Inquiries</h3>
          <form onSubmit={handleCheckBalance} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <input type="text" placeholder="Enter TIN Number to Search" value={tin} onChange={(e) => setTin(e.target.value)} style={{ flex: 1, padding: '12px', border: '1px solid #ccc', borderRadius: '5px' }} />
            <button type="submit" style={{ backgroundColor: '#003366', color: 'white', border: 'none', padding: '12px 20px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>Search</button>
          </form>

          {error && <p style={{ color: 'red', fontWeight: 'bold' }}>⚠️ {error}</p>}
          {successMsg && <p style={{ color: 'green', fontWeight: 'bold' }}>✅ {successMsg}</p>}

          {taxpayerData && (
            <div style={{ background: '#f8f9fa', padding: '20px', borderRadius: '5px', borderLeft: '5px solid #003366' }}>
              <h4>Official Registry Data:</h4>
              <p><strong>Business Name:</strong> {taxpayerData.name}</p>
              <p><strong>TIN:</strong> {taxpayerData.tin}</p>
              <p><strong>Annual Revenue:</strong> {taxpayerData.annualRevenue.toLocaleString()} Birr</p>
              <p><strong>Total Tax Paid:</strong> {taxpayerData.taxPaid.toLocaleString()} Birr</p>
              <p style={{ color: taxpayerData.balanceDue > 0 ? '#d9534f' : '#28a745', fontSize: '18px' }}><strong>Outstanding Balance Due: {taxpayerData.balanceDue.toLocaleString()} Birr</strong></p>

              {taxpayerData.balanceDue > 0 && (
                <div style={{ marginTop: '20px', paddingTop: '15px', borderTop: '1px dashed #ccc' }}>
                  <h5>Execute Tax Payment</h5>
                  <form onSubmit={handlePayTax} style={{ display: 'flex', gap: '10px' }}>
                    <input type="number" placeholder="Amount (Birr)" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} style={{ flex: 1, padding: '10px', border: '1px solid #ccc', borderRadius: '5px' }} />
                    <button type="submit" style={{ backgroundColor: '#28a745', color: 'white', border: 'none', padding: '10px 15px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>Pay Now</button>
                  </form>
                </div>
              )}
            </div>
          )}
        </div>

      </main>
    </div>
  );
}

export default App;