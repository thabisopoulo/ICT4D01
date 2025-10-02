// App.jsx
import React, { useState, useEffect } from 'react';
import { supabase } from './services/supabase';

// --- Responsive Styles ---
const styles = {
  container: {
    padding: '10px',
    fontFamily: 'Arial, sans-serif',
    maxWidth: '1000px',
    margin: '0 auto',
    width: '95%',
  },
  header: {
    textAlign: 'center',
    backgroundColor: '#cce5ff',
    padding: '15px',
    borderRadius: '8px',
    marginBottom: '10px',
    color: '#004085',
    fontSize: '1.5rem',
    fontWeight: 'bold',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
  },
  tabContainer: {
    display: 'flex',
    justifyContent: 'space-around',
    marginBottom: '10px',
    flexWrap: 'wrap',
  },
  tabButton: selected => ({
    flex: 1,
    padding: '10px',
    margin: '2px',
    border: 'none',
    borderRadius: '4px',
    backgroundColor: selected ? '#007bff' : '#e2e2e2',
    color: selected ? 'white' : 'black',
    cursor: 'pointer',
    minWidth: '100px',
    textAlign: 'center',
  }),
  card: {
    padding: '15px',
    border: '1px solid #ccc',
    borderRadius: '8px',
    marginBottom: '15px',
  },
  input: {
    padding: '10px',
    marginBottom: '10px',
    borderRadius: '4px',
    border: '1px solid #ccc',
    width: '100%',
    boxSizing: 'border-box',
  },
  button: {
    padding: '10px',
    borderRadius: '4px',
    border: 'none',
    backgroundColor: '#007bff',
    color: 'white',
    cursor: 'pointer',
    margin: '5px 0',
    width: '100%',
    boxSizing: 'border-box',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    marginTop: '10px',
  },
  th: {
    border: '1px solid #ccc',
    padding: '8px',
    backgroundColor: '#f0f0f0',
    textAlign: 'left',
  },
  td: {
    border: '1px solid #ccc',
    padding: '8px',
    textAlign: 'left',
  },
};

// --- Responsive Table Wrapper ---
function ResponsiveTable({ children }) {
  return <div style={{ overflowX: 'auto', width: '100%' }}>{children}</div>;
}

// --- Audit Logging Helper ---
async function logAction({ user_id, table_name, action, record_id }) {
  await supabase.from('audit_logs').insert([{ user_id, table_name, action, record_id }]);
}

// --- Login Page ---
function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function handleLogin(e) {
    e.preventDefault();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return setError(error.message);

    if (data.user) {
      const { data: userData } = await supabase.from('users').select('*').eq('id', data.user.id).single();
      if (!userData) return setError('User not found or not assigned a role');
      onLogin(userData);
    }
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.header}>Health Center System</h1>
      <div style={styles.card}>
        <h2>Sign In</h2>
        {error && <div style={{ color: 'red', marginBottom: 10 }}>{error}</div>}
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column' }}>
          <input style={styles.input} type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
          <input style={styles.input} type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
          <button style={styles.button} type="submit">Login</button>
        </form>
      </div>
    </div>
  );
}

// --- Tabs Component ---
function Tabs({ tabs, currentTab, setCurrentTab }) {
  return (
    <div style={styles.tabContainer}>
      {tabs.map(tab => (
        <button
          key={tab}
          style={styles.tabButton(tab === currentTab)}
          onClick={() => setCurrentTab(tab)}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}

// --- Admin Dashboard ---
function AdminDashboard({ currentUser, logout }) {
  const [users, setUsers] = useState([]);
  const [patients, setPatients] = useState([]);
  const [tab, setTab] = useState('Users');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('');

  useEffect(() => {
    async function fetchData() {
      const { data: usersData } = await supabase.from('users').select('*');
      setUsers(usersData || []);
      const { data: patientsData } = await supabase.from('patients').select('*');
      setPatients(patientsData || []);
    }
    fetchData();
  }, []);

  async function addUser() {
    if (!name || !email || !password || !role) return alert('All fields required');
    const { data: authUser, error: authError } = await supabase.auth.signUp({ email, password });
    if (authError) return alert(authError.message);

    const { data, error } = await supabase.from('users').insert([{ id: authUser.user.id, name, email, role }]).select().single();
    if (error) alert(error.message);
    else setUsers([...users, data]);
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.header}>Admin Dashboard</h1>
      <button style={styles.button} onClick={logout}>Logout</button>

      <Tabs tabs={['Users', 'Patients']} currentTab={tab} setCurrentTab={setTab} />

      {tab === 'Users' && (
        <div>
          <div style={styles.card}>
            <h3>Add User</h3>
            <input style={styles.input} placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
            <input style={styles.input} placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
            <input style={styles.input} placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
            <select style={styles.input} value={role} onChange={e => setRole(e.target.value)}>
              <option value="">Select Role</option>
              <option value="nurse">Nurse</option>
              <option value="radiologist">Radiologist</option>
              <option value="surgical">Surgical</option>
            </select>
            <button style={styles.button} onClick={addUser}>Add User</button>
          </div>

          <ResponsiveTable>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Name</th>
                  <th style={styles.th}>Email</th>
                  <th style={styles.th}>Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td style={styles.td}>{u.name}</td>
                    <td style={styles.td}>{u.email}</td>
                    <td style={styles.td}>{u.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ResponsiveTable>
        </div>
      )}

      {tab === 'Patients' && (
        <ResponsiveTable>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Phone</th>
                <th style={styles.th}>Address</th>
              </tr>
            </thead>
            <tbody>
              {patients.map(p => (
                <tr key={p.id}>
                  <td style={styles.td}>{p.name}</td>
                  <td style={styles.td}>{p.phone}</td>
                  <td style={styles.td}>{p.address}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ResponsiveTable>
      )}
    </div>
  );
}

// --- Nurse Dashboard ---
function NurseDashboard({ currentUser, logout }) {
  const [patients, setPatients] = useState([]);
  const [tab, setTab] = useState('Add Patient');

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  async function fetchPatients() {
    const { data } = await supabase.from('patients').select('*');
    setPatients(data || []);
  }

  async function addPatient() {
    if (!name || !phone) return alert('Name and phone required');
    const { data, error } = await supabase.from('patients').insert([{ name, phone, address }]);
    if (error) alert(error.message);
    else setPatients([...patients, data[0]]);
  }

  useEffect(() => { fetchPatients(); }, []);

  return (
    <div style={styles.container}>
      <h1 style={styles.header}>Nurse Dashboard</h1>
      <button style={styles.button} onClick={logout}>Logout</button>

      <Tabs tabs={['Add Patient', 'All Patients']} currentTab={tab} setCurrentTab={setTab} />

      {tab === 'Add Patient' && (
        <div style={styles.card}>
          <input style={styles.input} placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
          <input style={styles.input} placeholder="Phone" value={phone} onChange={e => setPhone(e.target.value)} />
          <input style={styles.input} placeholder="Address" value={address} onChange={e => setAddress(e.target.value)} />
          <button style={styles.button} onClick={addPatient}>Add Patient</button>
        </div>
      )}

      {tab === 'All Patients' && (
        <ResponsiveTable>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Phone</th>
                <th style={styles.th}>Address</th>
              </tr>
            </thead>
            <tbody>
              {patients.map(p => (
                <tr key={p.id}>
                  <td style={styles.td}>{p.name}</td>
                  <td style={styles.td}>{p.phone}</td>
                  <td style={styles.td}>{p.address}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ResponsiveTable>
      )}
    </div>
  );
}

// --- Radiologist Dashboard ---
function RadiologistDashboard({ currentUser, logout }) {
  const [patients, setPatients] = useState([]);
  const [scans, setScans] = useState([]);
  const [tab, setTab] = useState('Upload Scan');

  const [fileName, setFileName] = useState('');
  const [report, setReport] = useState('');
  const [patientId, setPatientId] = useState('');

  async function fetchData() {
    const { data: patientsData } = await supabase.from('patients').select('*');
    setPatients(patientsData || []);
    const { data: scansData } = await supabase.from('radiology').select('*');
    setScans(scansData || []);
  }

  async function uploadScan() {
    if (!fileName || !report || !patientId) return alert('All fields required');
    const { data, error } = await supabase.from('radiology').insert([{ file_name: fileName, patient_id: patientId, uploaded_by: currentUser.id, report }]);
    if (error) alert(error.message);
    else setScans([...scans, data[0]]);
  }

  useEffect(() => { fetchData(); }, []);

  return (
    <div style={styles.container}>
      <h1 style={styles.header}>Radiologist Dashboard</h1>
      <button style={styles.button} onClick={logout}>Logout</button>

      <Tabs tabs={['Upload Scan', 'All Scans']} currentTab={tab} setCurrentTab={setTab} />

      {tab === 'Upload Scan' && (
        <div style={styles.card}>
          <select style={styles.input} value={patientId} onChange={e => setPatientId(e.target.value)}>
            <option value="">Select Patient</option>
            {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <input style={styles.input} placeholder="File Name" value={fileName} onChange={e => setFileName(e.target.value)} />
          <textarea style={styles.input} placeholder="Report" value={report} onChange={e => setReport(e.target.value)} />
          <button style={styles.button} onClick={uploadScan}>Upload</button>
        </div>
      )}

      {tab === 'All Scans' && (
        <ResponsiveTable>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>File</th>
                <th style={styles.th}>Patient</th>
                <th style={styles.th}>Report</th>
              </tr>
            </thead>
            <tbody>
              {scans.map(s => (
                <tr key={s.id}>
                  <td style={styles.td}>{s.file_name}</td>
                  <td style={styles.td}>{patients.find(p => p.id === s.patient_id)?.name}</td>
                  <td style={styles.td}>{s.report}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ResponsiveTable>
      )}
    </div>
  );
}

// --- Surgical Dashboard ---
function SurgicalDashboard({ currentUser, logout }) {
  const [patients, setPatients] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [tab, setTab] = useState('Add Prescription');

  const [patientId, setPatientId] = useState('');
  const [text, setText] = useState('');

  async function fetchData() {
    const { data: patientsData } = await supabase.from('patients').select('*');
    setPatients(patientsData || []);
    const { data: presData } = await supabase.from('prescriptions').select('*');
    setPrescriptions(presData || []);
  }

  async function addPrescription() {
    if (!patientId || !text) return alert('All fields required');
    const { data } = await supabase.from('prescriptions').insert([{ patient_id: patientId, created_by: currentUser.id, text }]);
    setPrescriptions([...prescriptions, data[0]]);
  }

  useEffect(() => { fetchData(); }, []);

  return (
    <div style={styles.container}>
      <h1 style={styles.header}>Surgical Dashboard</h1>
      <button style={styles.button} onClick={logout}>Logout</button>

      <Tabs tabs={['Add Prescription', 'All Prescriptions']} currentTab={tab} setCurrentTab={setTab} />

      {tab === 'Add Prescription' && (
        <div style={styles.card}>
          <select style={styles.input} value={patientId} onChange={e => setPatientId(e.target.value)}>
            <option value="">Select Patient</option>
            {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <textarea style={styles.input} placeholder="Prescription Text" value={text} onChange={e => setText(e.target.value)} />
          <button style={styles.button} onClick={addPrescription}>Add Prescription</button>
        </div>
      )}

      {tab === 'All Prescriptions' && (
        <ResponsiveTable>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Patient</th>
                <th style={styles.th}>Text</th>
              </tr>
            </thead>
            <tbody>
              {prescriptions.map(p => (
                <tr key={p.id}>
                  <td style={styles.td}>{patients.find(pt => pt.id === p.patient_id)?.name}</td>
                  <td style={styles.td}>{p.text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ResponsiveTable>
      )}
    </div>
  );
}

// --- Main App ---
export default function App() {
  const [currentUser, setCurrentUser] = useState(null);

  function logout() {
    supabase.auth.signOut();
    setCurrentUser(null);
  }

  if (!currentUser) return <LoginPage onLogin={setCurrentUser} />;

  if (currentUser.role === 'admin') return <AdminDashboard currentUser={currentUser} logout={logout} />;
  if (currentUser.role === 'nurse') return <NurseDashboard currentUser={currentUser} logout={logout} />;
  if (currentUser.role === 'radiologist') return <RadiologistDashboard currentUser={currentUser} logout={logout} />;
  if (currentUser.role === 'surgical') return <SurgicalDashboard currentUser={currentUser} logout={logout} />;

  return <div>Role not recognized</div>;
}
