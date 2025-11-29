import axios from 'axios';
import { useState } from 'react';

export default function CreateContract() {
  const [form, setForm] = useState({
    contract_name: '',
    vendor: '',
    department: '',
    value: '',
    currency: 'ZAR',
    start_date: '',
    expiry_date: '',
    owner_name: '',
    owner_email: '',
    key_deliverables: ''
  });
  const [msg, setMsg] = useState('');

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async e => {
    e.preventDefault();
    try {
      const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000';
      const resp = await axios.post(`${baseUrl}/api/contracts`, form);
      setMsg('Contract created successfully');
      setForm({ contract_name: '', vendor: '', department: '', value: '', currency: 'ZAR', start_date: '', expiry_date: '', owner_name: '', owner_email: '', key_deliverables: '' });
    } catch (err) {
      console.error(err);
      setMsg('Error creating contract');
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h1>Create Contract</h1>
      <form onSubmit={onSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', maxWidth: 900 }}>
        <input name="contract_name" value={form.contract_name} onChange={onChange} placeholder="Contract name" required />
        <input name="vendor" value={form.vendor} onChange={onChange} placeholder="Vendor" />
        <input name="department" value={form.department} onChange={onChange} placeholder="Department" />
        <input name="value" value={form.value} onChange={onChange} placeholder="Contract value" />
        <input name="currency" value={form.currency} onChange={onChange} placeholder="Currency" />
        <input name="start_date" value={form.start_date} onChange={onChange} type="date" />
        <input name="expiry_date" value={form.expiry_date} onChange={onChange} type="date" />
        <input name="owner_name" value={form.owner_name} onChange={onChange} placeholder="Owner name" />
        <input name="owner_email" value={form.owner_email} onChange={onChange} placeholder="Owner email" type="email" />
        <textarea name="key_deliverables" value={form.key_deliverables} onChange={onChange} placeholder="Key deliverables" style={{ gridColumn: '1 / -1' }} />
        <button style={{ gridColumn: '1 / -1' }} type="submit">Create</button>
      </form>
      {msg && <p>{msg}</p>}
    </div>
  );
}
