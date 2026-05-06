import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Pill, 
  History, 
  FileText,
  ChevronRight,
  Send
} from 'lucide-react';
import { createClient } from '@supabase/supabase-js';
import axios from 'axios';

const supabaseUrl = 'https://knbtifrtswccfxnoaymv.supabase.co';
const supabaseKey = 'sb_publishable_wpzK9ny7mIeUermZDefzkQ_oPUsr6Pi';
const supabase = createClient(supabaseUrl, supabaseKey);

const API_BASE = 'http://localhost:8000';

const DoctorDashboard = () => {
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [prescription, setPrescription] = useState({
    medicine_name: '',
    dosage: '',
    frequency: '',
    duration: '',
    instructions: ''
  });
  const [loading, setLoading] = useState(false);
  const [patientHistory, setPatientHistory] = useState([]);

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'patient');
    if (data) setPatients(data);
  };

  const selectPatient = async (patient) => {
    setSelectedPatient(patient);
    // Fetch patient history
    const { data: symptoms } = await supabase
      .from('symptoms')
      .select('*')
      .eq('patient_id', patient.id)
      .order('occurrence_date', { ascending: false });
    
    if (symptoms) setPatientHistory(symptoms);
  };

  const handlePrescribe = async (e) => {
    e.preventDefault();
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();

    const { error } = await supabase
      .from('prescriptions')
      .insert([{
        ...prescription,
        patient_id: selectedPatient.id,
        doctor_id: user.id
      }]);

    if (!error) {
      alert("Prescription sent successfully!");
      setPrescription({
        medicine_name: '',
        dosage: '',
        frequency: '',
        duration: '',
        instructions: ''
      });
    }
    setLoading(false);
  };

  const filteredPatients = patients.filter(p => 
    p.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="doctor-dashboard">
      <header className="page-header">
        <div>
          <h1>Doctor Dashboard</h1>
          <p>Manage your patients and prescriptions.</p>
        </div>
      </header>

      <div className="dashboard-grid">
        {/* Patient List */}
        <div className="patient-list-section glass-card">
          <div className="section-header">
            <Users size={20} color="var(--primary)" />
            <h3>My Patients</h3>
          </div>
          <div className="search-box">
            <Search size={18} />
            <input 
              placeholder="Search patients..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="patient-list">
            {filteredPatients.map(patient => (
              <div 
                key={patient.id} 
                className={`patient-item ${selectedPatient?.id === patient.id ? 'active' : ''}`}
                onClick={() => selectPatient(patient)}
              >
                <div className="patient-avatar">{patient.full_name?.charAt(0)}</div>
                <div className="patient-info">
                  <div className="patient-name">{patient.full_name}</div>
                  <div className="patient-id">ID: {patient.id.slice(0, 8)}</div>
                </div>
                <ChevronRight size={18} />
              </div>
            ))}
          </div>
        </div>

        {/* Action Panel */}
        <div className="action-panel">
          {selectedPatient ? (
            <div className="selected-patient-view">
              <div className="patient-header-card glass-card">
                <h2>{selectedPatient.full_name}</h2>
                <div className="patient-meta">
                  <span>Patient ID: {selectedPatient.id}</span>
                </div>
              </div>

              <div className="panel-grid">
                {/* Prescription Form */}
                <div className="prescription-section glass-card">
                  <div className="section-header">
                    <Pill size={20} color="var(--primary)" />
                    <h3>New Prescription</h3>
                  </div>
                  <form onSubmit={handlePrescribe}>
                    <div className="form-group">
                      <label className="form-label">Medicine Name</label>
                      <input 
                        required 
                        value={prescription.medicine_name}
                        onChange={(e) => setPrescription({...prescription, medicine_name: e.target.value})}
                      />
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Dosage</label>
                        <input 
                          placeholder="e.g. 500mg" 
                          value={prescription.dosage}
                          onChange={(e) => setPrescription({...prescription, dosage: e.target.value})}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Frequency</label>
                        <input 
                          placeholder="e.g. Twice daily" 
                          value={prescription.frequency}
                          onChange={(e) => setPrescription({...prescription, frequency: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Duration</label>
                      <input 
                        placeholder="e.g. 7 days" 
                        value={prescription.duration}
                        onChange={(e) => setPrescription({...prescription, duration: e.target.value})}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Instructions</label>
                      <textarea 
                        rows="2"
                        value={prescription.instructions}
                        onChange={(e) => setPrescription({...prescription, instructions: e.target.value})}
                      />
                    </div>
                    <button className="btn btn-primary w-full" type="submit" disabled={loading}>
                      {loading ? 'Sending...' : 'Send Prescription'}
                      <Send size={18} />
                    </button>
                  </form>
                </div>

                {/* Patient History Snippet */}
                <div className="history-snippet glass-card">
                  <div className="section-header">
                    <History size={20} color="var(--primary)" />
                    <h3>Recent Symptoms</h3>
                  </div>
                  <div className="history-list">
                    {patientHistory.map(s => (
                      <div key={s.id} className="history-item">
                        <div className="history-date">{s.occurrence_date}</div>
                        <div className="history-desc">{s.description}</div>
                        <div className={`severity-badge s-${s.severity}`}>
                          Severity: {s.severity}
                        </div>
                      </div>
                    ))}
                    {patientHistory.length === 0 && <p className="empty-text">No symptom history found.</p>}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="no-selection glass-card">
              <Users size={64} color="var(--border)" />
              <h3>Select a patient to begin</h3>
              <p>Choose a patient from the list on the left to view history and issue prescriptions.</p>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .doctor-dashboard { display: flex; flex-direction: column; gap: 2rem; }
        .dashboard-grid { display: grid; grid-template-columns: 320px 1fr; gap: 1.5rem; height: calc(100vh - 180px); }
        
        .patient-list-section { display: flex; flex-direction: column; padding: 1.5rem; }
        .search-box { 
          display: flex; align-items: center; gap: 0.75rem; 
          background: var(--background); padding: 0.75rem; 
          border-radius: var(--radius-md); margin: 1rem 0;
        }
        .search-box input { border: none; background: transparent; padding: 0; }
        .search-box input:focus { box-shadow: none; }
        
        .patient-list { overflow-y: auto; flex: 1; }
        .patient-item { 
          display: flex; align-items: center; gap: 1rem; padding: 1rem; 
          border-radius: var(--radius-md); cursor: pointer; transition: all 0.2s;
        }
        .patient-item:hover { background: var(--background); }
        .patient-item.active { background: var(--primary); color: white; }
        .patient-avatar { 
          width: 36px; height: 36px; border-radius: 50%; 
          background: var(--border); display: flex; align-items: center; 
          justify-content: center; font-weight: 600; 
        }
        .patient-item.active .patient-avatar { background: rgba(255,255,255,0.2); color: white; }
        .patient-info { flex: 1; }
        .patient-name { font-weight: 600; font-size: 0.95rem; }
        .patient-id { font-size: 0.75rem; opacity: 0.7; }
        
        .action-panel { height: 100%; overflow-y: auto; }
        .no-selection { 
          height: 100%; display: flex; flex-direction: column; 
          align-items: center; justify-content: center; text-align: center; gap: 1rem;
        }
        
        .patient-header-card { padding: 1.5rem; margin-bottom: 1.5rem; }
        .panel-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
        
        .prescription-section, .history-snippet { padding: 1.5rem; }
        .section-header { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1.5rem; }
        
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
        .w-full { width: 100%; }
        
        .history-list { display: flex; flex-direction: column; gap: 1rem; }
        .history-item { padding: 1rem; border-bottom: 1px solid var(--border); }
        .history-date { font-size: 0.75rem; color: var(--secondary); font-weight: 600; }
        .history-desc { margin: 0.25rem 0; font-weight: 500; }
        
        .severity-badge { 
          display: inline-block; padding: 0.25rem 0.5rem; 
          border-radius: 4px; font-size: 0.7rem; font-weight: 600;
        }
        .s-1, .s-2, .s-3 { background: #dcfce7; color: #166534; }
        .s-4, .s-5, .s-6 { background: #fef9c3; color: #854d0e; }
        .s-7, .s-8, .s-9, .s-10 { background: #fee2e2; color: #991b1b; }
        
        .empty-text { color: var(--secondary); text-align: center; margin-top: 2rem; font-style: italic; }
      `}</style>
    </div>
  );
};

export default DoctorDashboard;
