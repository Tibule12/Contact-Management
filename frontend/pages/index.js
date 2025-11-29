import Link from 'next/link';
import axios from 'axios';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function Home({ contracts = [] }) {
  const counts = {};
  contracts.forEach(c => {
    counts[c.department] = (counts[c.department] || 0) + 1;
  });
  const labels = Object.keys(counts);
  const data = {
    labels,
    datasets: [
      {
        label: '# contracts by department',
        data: labels.map(l => counts[l]),
        backgroundColor: 'rgba(53, 162, 235, 0.5)'
      }
    ]
  };

  return (
    <div style={{ padding: 24 }}>
      <h1>Supplier & Contract Service Management - Dashboard</h1>
      <nav>
        <Link href="/create-contract">Create Contract</Link>
      </nav>

      <div style={{ marginTop: 24 }}>
        <h2>Contracts</h2>
        <Bar data={data} />
      </div>

      <div style={{ marginTop: 24 }}>
        <h3>Total Contracts: {contracts.length}</h3>
      </div>
    </div>
  );
}

export async function getServerSideProps() {
  const baseUrl = process.env.BACKEND_URL || 'http://localhost:4000';
  try {
    const res = await axios.get(`${baseUrl}/api/contracts`);
    return { props: { contracts: res.data.data } };
  } catch (err) {
    console.error('Error fetching contracts', err.message);
    return { props: { contracts: [] } };
  }
}
