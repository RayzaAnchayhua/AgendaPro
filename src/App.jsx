import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from '@/components/Layout';
import Dashboard from '@/pages/Dashboard';
import Clients from '@/pages/Clients';
import Services from '@/pages/Services';
import NewAppointment from '@/pages/NewAppointment';
import Appointments from '@/pages/Appointments';

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/clients" element={<Clients />} />
          <Route path="/services" element={<Services />} />
          <Route path="/new-appointment" element={<NewAppointment />} />
          <Route path="/appointments" element={<Appointments />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
