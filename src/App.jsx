
import { useEffect, useState } from 'react';
import {
  LayoutDashboard, Users, Stethoscope, CalendarDays,
  Plus, RefreshCw, Activity, LogOut, Menu,
  Search, HeartPulse, UserRound, Clock, X
} from 'lucide-react';

import { api } from './services/api';
import './App.css';

function App() {
  const [page, setPage] = useState('Dashboard');
  const [stats, setStats] = useState({});
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');

  const [patientForm, setPatientForm] = useState({
    name: '',
    age: '',
    gender: 'Male',
    phone: '',
    blood_group: 'O+',
    address: ''
  });

  const [doctorForm, setDoctorForm] = useState({
    name: '',
    specialization: '',
    experience: '',
    phone: ''
  });

  const [appointmentForm, setAppointmentForm] = useState({
    patient_id: '',
    doctor_id: '',
    appointment_date: '',
    appointment_time: ''
  });

  const [showForm, setShowForm] = useState(false);

  async function loadData() {
    setLoading(true);
    setError('');

    try {
      const [p, d, a, s] = await Promise.all([
        api.getPatients(),
        api.getDoctors(),
        api.getAppointments(),
        api.getStats()
      ]);

      setPatients(p.patients || []);
      setDoctors(d.doctors || []);
      setAppointments(a.appointments || []);
      setStats(s);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function notify(message) {
    setSuccess(message);
    setError('');
    setShowForm(false);
    setTimeout(() => setSuccess(''), 3500);
  }

  async function addPatient(e) {
    e.preventDefault();

    try {
      const result = await api.createPatient({
        ...patientForm,
        age: Number(patientForm.age)
      });

      notify(result.message);
      setPatientForm({
        name: '',
        age: '',
        gender: 'Male',
        phone: '',
        blood_group: 'O+',
        address: ''
      });

      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function addDoctor(e) {
    e.preventDefault();

    try {
      const result = await api.createDoctor({
        ...doctorForm,
        experience: Number(doctorForm.experience)
      });

      notify(result.message);

      setDoctorForm({
        name: '',
        specialization: '',
        experience: '',
        phone: ''
      });

      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function addAppointment(e) {
    e.preventDefault();

    try {
      const result = await api.createAppointment(
        appointmentForm
      );

      notify(result.message);

      setAppointmentForm({
        patient_id: '',
        doctor_id: '',
        appointment_date: '',
        appointment_time: ''
      });

      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deactivatePatient(id) {
    if (!window.confirm('Deactivate this patient?')) return;

    try {
      const result = await api.deactivatePatient(id);
      notify(result.message);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deactivateDoctor(id) {
    if (!window.confirm('Deactivate this doctor?')) return;

    try {
      const result = await api.deactivateDoctor(id);
      notify(result.message);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function changeAppointment(id, status) {
    try {
      const result = await api.updateAppointment(id, status);
      notify(result.message);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  const menu = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Patients', icon: Users },
    { name: 'Doctors', icon: Stethoscope },
    { name: 'Appointments', icon: CalendarDays }
  ];

  const filteredPatients = patients.filter(p =>
    `${p.name} ${p.patient_id} ${p.phone}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const filteredDoctors = doctors.filter(d =>
    `${d.name} ${d.doctor_id} ${d.specialization}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const filteredAppointments = appointments.filter(a =>
    `${a.appointment_id} ${a.patient_id} ${a.doctor_id}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  function openPage(name) {
    setPage(name);
    setSearch('');
    setShowForm(false);
    setError('');
    setSuccess('');
  }

  const statCards = [
    {
      label: 'Total Patients',
      value: stats.total_patients ?? 0,
      icon: Users,
      color: 'blue'
    },
    {
      label: 'Total Doctors',
      value: stats.total_doctors ?? 0,
      icon: Stethoscope,
      color: 'green'
    },
    {
      label: 'Appointments',
      value: stats.total_appointments ?? 0,
      icon: CalendarDays,
      color: 'orange'
    }
  ];

  return (
    <div className="app-shell">

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <HeartPulse size={25} />
          </div>
          <div>
            <h2>ABC Hospital</h2>
            <span>Management System</span>
          </div>
        </div>

        <p className="nav-label">MAIN MENU</p>

        <nav>
          {menu.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${page === item.name ? 'active' : ''}`}
                onClick={() => openPage(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="admin-avatar">AD</div>
          <div>
            <strong>Administrator</strong>
            <small>Hospital Admin</small>
          </div>
        </div>
      </aside>

      <main className="main-area">

        <header className="topbar">
          <div>
            <h1>{page}</h1>
            <p>ABC Multispeciality Hospital / {page}</p>
          </div>

          <div className="top-actions">
            <button className="refresh-btn" onClick={loadData}>
              <RefreshCw size={17} />
              Refresh
            </button>
            <div className="admin-avatar">AD</div>
          </div>
        </header>

        <section className="content">

          {error && (
            <div className="alert error">
              {error}
              <button onClick={() => setError('')}><X size={16}/></button>
            </div>
          )}

          {success && (
            <div className="alert success">
              {success}
            </div>
          )}

          {loading && <p className="loading">Loading hospital data...</p>}

          {page === 'Dashboard' && (
            <>
              <div className="welcome">
                <div>
                  <h2>Welcome back, Administrator!</h2>
                  <p>Here is your hospital's operational overview.</p>
                </div>
                <Activity size={38} />
              </div>

              <div className="stats-grid">
                {statCards.map(card => {
                  const Icon = card.icon;

                  return (
                    <div className="stat-card" key={card.label}>
                      <div className={`stat-icon ${card.color}`}>
                        <Icon size={23} />
                      </div>
                      <p>{card.label}</p>
                      <h2>{card.value}</h2>
                    </div>
                  );
                })}
              </div>

              <div className="panel">
                <div className="panel-heading">
                  <h3>Recent Appointments</h3>
                  <button
                    className="text-btn"
                    onClick={() => openPage('Appointments')}
                  >
                    View all
                  </button>
                </div>

                <AppointmentTable
                  appointments={appointments.slice(0, 5)}
                  patients={patients}
                  doctors={doctors}
                />
              </div>
            </>
          )}

          {page === 'Patients' && (
            <div className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Patient Management</h3>
                  <p>Manage hospital patient records</p>
                </div>

                <button
                  className="primary-btn"
                  onClick={() => setShowForm(!showForm)}
                >
                  <Plus size={17}/> Add Patient
                </button>
              </div>

              {showForm && (
                <form className="form-grid" onSubmit={addPatient}>
                  <Field label="Patient Name">
                    <input required minLength="2" value={patientForm.name}
                      onChange={e => setPatientForm({...patientForm, name:e.target.value})}/>
                  </Field>

                  <Field label="Age">
                    <input type="number" min="0" max="120" required value={patientForm.age}
                      onChange={e => setPatientForm({...patientForm, age:e.target.value})}/>
                  </Field>

                  <Field label="Gender">
                    <select value={patientForm.gender}
                      onChange={e => setPatientForm({...patientForm, gender:e.target.value})}>
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </select>
                  </Field>

                  <Field label="Phone">
                    <input required minLength="10" maxLength="15" value={patientForm.phone}
                      onChange={e => setPatientForm({...patientForm, phone:e.target.value})}/>
                  </Field>

                  <Field label="Blood Group">
                    <select value={patientForm.blood_group}
                      onChange={e => setPatientForm({...patientForm, blood_group:e.target.value})}>
                      {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(x => <option key={x}>{x}</option>)}
                    </select>
                  </Field>

                  <Field label="Address">
                    <input required value={patientForm.address}
                      onChange={e => setPatientForm({...patientForm, address:e.target.value})}/>
                  </Field>

                  <div className="form-actions">
                    <button className="primary-btn">Register Patient</button>
                    <button type="button" className="secondary-btn"
                      onClick={() => setShowForm(false)}>Cancel</button>
                  </div>
                </form>
              )}

              <SearchBar value={search} onChange={setSearch}/>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Patient ID</th>
                      <th>Name</th>
                      <th>Age</th>
                      <th>Gender</th>
                      <th>Phone</th>
                      <th>Blood Group</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPatients.map(p => (
                      <tr key={p.patient_id}>
                        <td>{p.patient_id}</td>
                        <td>{p.name}</td>
                        <td>{p.age}</td>
                        <td>{p.gender}</td>
                        <td>{p.phone}</td>
                        <td>{p.blood_group}</td>
                        <td><Status value={p.status}/></td>
                        <td>
                          {p.status === 'ACTIVE' && (
                            <button className="danger-btn"
                              onClick={() => deactivatePatient(p.patient_id)}>
                              Deactivate
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredPatients.length === 0 && <Empty/>}
              </div>
            </div>
          )}

          {page === 'Doctors' && (
            <div className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Doctor Management</h3>
                  <p>Manage hospital doctor profiles</p>
                </div>
                <button className="primary-btn"
                  onClick={() => setShowForm(!showForm)}>
                  <Plus size={17}/> Add Doctor
                </button>
              </div>

              {showForm && (
                <form className="form-grid" onSubmit={addDoctor}>
                  <Field label="Doctor Name">
                    <input required value={doctorForm.name}
                      onChange={e => setDoctorForm({...doctorForm,name:e.target.value})}/>
                  </Field>

                  <Field label="Specialization">
                    <input required value={doctorForm.specialization}
                      onChange={e => setDoctorForm({...doctorForm,specialization:e.target.value})}/>
                  </Field>

                  <Field label="Experience (Years)">
                    <input type="number" min="0" required value={doctorForm.experience}
                      onChange={e => setDoctorForm({...doctorForm,experience:e.target.value})}/>
                  </Field>

                  <Field label="Phone">
                    <input required value={doctorForm.phone}
                      onChange={e => setDoctorForm({...doctorForm,phone:e.target.value})}/>
                  </Field>

                  <div className="form-actions">
                    <button className="primary-btn">Add Doctor</button>
                    <button type="button" className="secondary-btn"
                      onClick={() => setShowForm(false)}>Cancel</button>
                  </div>
                </form>
              )}

              <SearchBar value={search} onChange={setSearch}/>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Doctor ID</th>
                      <th>Name</th>
                      <th>Specialization</th>
                      <th>Experience</th>
                      <th>Phone</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDoctors.map(d => (
                      <tr key={d.doctor_id}>
                        <td>{d.doctor_id}</td>
                        <td>{d.name}</td>
                        <td>{d.specialization}</td>
                        <td>{d.experience} years</td>
                        <td>{d.phone}</td>
                        <td><Status value={d.status}/></td>
                        <td>
                          {d.status === 'ACTIVE' && (
                            <button className="danger-btn"
                              onClick={() => deactivateDoctor(d.doctor_id)}>
                              Deactivate
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredDoctors.length === 0 && <Empty/>}
              </div>
            </div>
          )}

          {page === 'Appointments' && (
            <div className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Appointment Management</h3>
                  <p>Schedule and manage patient appointments</p>
                </div>
                <button className="primary-btn"
                  onClick={() => setShowForm(!showForm)}>
                  <Plus size={17}/> Book Appointment
                </button>
              </div>

              {showForm && (
                <form className="form-grid" onSubmit={addAppointment}>
                  <Field label="Patient">
                    <select required value={appointmentForm.patient_id}
                      onChange={e => setAppointmentForm({...appointmentForm,patient_id:e.target.value})}>
                      <option value="">Select patient</option>
                      {patients.filter(p => p.status === 'ACTIVE').map(p =>
                        <option key={p.patient_id} value={p.patient_id}>
                          {p.name} ({p.patient_id})
                        </option>
                      )}
                    </select>
                  </Field>

                  <Field label="Doctor">
                    <select required value={appointmentForm.doctor_id}
                      onChange={e => setAppointmentForm({...appointmentForm,doctor_id:e.target.value})}>
                      <option value="">Select doctor</option>
                      {doctors.filter(d => d.status === 'ACTIVE').map(d =>
                        <option key={d.doctor_id} value={d.doctor_id}>
                          {d.name} - {d.specialization}
                        </option>
                      )}
                    </select>
                  </Field>

                  <Field label="Appointment Date">
                    <input type="date" required min={new Date().toLocaleDateString('en-CA')}
                      value={appointmentForm.appointment_date}
                      onChange={e => setAppointmentForm({...appointmentForm,appointment_date:e.target.value})}/>
                  </Field>

                  <Field label="Appointment Time">
                    <input type="time" required value={appointmentForm.appointment_time}
                      onChange={e => setAppointmentForm({...appointmentForm,appointment_time:e.target.value})}/>
                  </Field>

                  <div className="form-actions">
                    <button className="primary-btn">Confirm Appointment</button>
                    <button type="button" className="secondary-btn"
                      onClick={() => setShowForm(false)}>Cancel</button>
                  </div>
                </form>
              )}

              <SearchBar value={search} onChange={setSearch}/>

              <AppointmentTable
                appointments={filteredAppointments}
                patients={patients}
                doctors={doctors}
                onStatusChange={changeAppointment}
              />
            </div>
          )}

        </section>

        <footer>
          ABC Hospital Management System · React + FastAPI + AWS DynamoDB
        </footer>
      </main>
    </div>
  );
}

function Field({label, children}) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function SearchBar({value, onChange}) {
  return (
    <div className="search-box">
      <Search size={18}/>
      <input placeholder="Search records..." value={value}
        onChange={e => onChange(e.target.value)}/>
    </div>
  );
}

function Status({value}) {
  return <span className={`status ${value?.toLowerCase()}`}>
    {value || 'UNKNOWN'}
  </span>;
}

function Empty() {
  return <div className="empty">No records found</div>;
}

function AppointmentTable({
  appointments, patients, doctors, onStatusChange
}) {
  function findName(list, id, key) {
    return list.find(item => item[key] === id)?.name || id;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Appointment ID</th>
            <th>Patient</th>
            <th>Doctor</th>
            <th>Date</th>
            <th>Time</th>
            <th>Status</th>
            {onStatusChange && <th>Action</th>}
          </tr>
        </thead>
        <tbody>
          {appointments.map(a => (
            <tr key={a.appointment_id}>
              <td>{a.appointment_id}</td>
              <td>{findName(patients,a.patient_id,'patient_id')}</td>
              <td>{findName(doctors,a.doctor_id,'doctor_id')}</td>
              <td>{a.appointment_date}</td>
              <td>{a.appointment_time}</td>
              <td><Status value={a.status}/></td>
              {onStatusChange && (
                <td>
                  {a.status === 'CONFIRMED' && (
                    <div className="action-group">
                      <button className="complete-btn"
                        onClick={() => onStatusChange(a.appointment_id,'COMPLETED')}>
                        Complete
                      </button>
                      <button className="danger-btn"
                        onClick={() => onStatusChange(a.appointment_id,'CANCELLED')}>
                        Cancel
                      </button>
                    </div>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {appointments.length === 0 && <Empty/>}
    </div>
  );
}

export default App;

