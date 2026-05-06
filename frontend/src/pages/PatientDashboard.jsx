import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Activity, 
  TrendingUp, 
  MessageSquare, 
  AlertCircle,
  BrainCircuit
} from 'lucide-react';
import { createClient } from '@supabase/supabase-js';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import axios from 'axios';

const supabaseUrl = 'https://knbtifrtswccfxnoaymv.supabase.co';
const supabaseKey = 'sb_publishable_wpzK9ny7mIeUermZDefzkQ_oPUsr6Pi';
const supabase = createClient(supabaseUrl, supabaseKey);

const API_BASE = 'http://localhost:8000';

const PatientDashboard = () => {
  const [symptoms, setSymptoms] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSymptom, setNewSymptom] = useState({ description: '', severity: 5 });
  const [aiSummary, setAiSummary] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    fetchSymptoms();
    fetchAlerts();
  }, []);

  const fetchSymptoms = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    const { data } = await supabase
      .from('symptoms')
      .select('*')
      .eq('patient_id', user.id)
      .order('occurrence_date', { ascending: true });
    
    if (data) setSymptoms(data);
  };

  const fetchAlerts = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    try {
      const response = await axios.get(`${API_BASE}/alerts/${user.id}`);
      setAlerts(response.data.alerts);
    } catch (err) {
      console.error("Alerts fetch failed", err);
    }
  };

  const handleAddSymptom = async (e) => {
    e.preventDefault();
    const { data: { user } } = await supabase.auth.getUser();
    
    const { error } = await supabase
      .from('symptoms')
      .insert([{ 
        ...newSymptom, 
        patient_id: user.id,
        occurrence_date: new Date().toISOString().split('T')[0]
      }]);

    if (!error) {
      setShowAddModal(false);
      setNewSymptom({ description: '', severity: 5 });
      fetchSymptoms();
      fetchAlerts();
    }
  };

  const generateAiSummary = async () => {
    setLoadingAi(true);
    const { data: { user } } = await supabase.auth.getUser();
    try {
      const response = await axios.post(`${API_BASE}/ai/summarize-history?patient_id=${user.id}`);
      setAiSummary(response.data.summary);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="patient-dashboard">
      <header className="page-header">
        <div>
          <h1>Welcome Back</h1>
          <p>Here's your health overview for today.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          <Plus size={18} />
          <span>Report Symptom</span>
        </button>
      </header>

      {alerts.length > 0 && (
        <div className="alerts-section">
          {alerts.map((alert, i) => (
            <div key={i} className={`alert-card ${alert.type}`}>
              <AlertCircle size={20} />
              <span>{alert.message}</span>
            </div>
          ))}
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Logs</div>
          <div className="stat-value">{symptoms.length}</div>
          <Activity size={24} color="var(--primary)" />
        </div>
        <div className="stat-card">
          <div className="stat-label">Avg. Severity</div>
          <div className="stat-value">
            {symptoms.length > 0 
              ? (symptoms.reduce((acc, s) => acc + s.severity, 0) / symptoms.length).toFixed(1)
              : '0'
            }
          </div>
          <TrendingUp size={24} color="var(--success)" />
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="chart-section glass-card">
          <h3>Symptom Timeline</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={symptoms}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="occurrence_date" />
                <YAxis domain={[0, 10]} />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="severity" 
                  stroke="var(--primary)" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: 'var(--primary)' }}
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="ai-assistant-section glass-card">
          <div className="ai-header">
            <BrainCircuit size={24} color="var(--primary)" />
            <h3>AI Health Summary</h3>
          </div>
          <div className="ai-content">
            {aiSummary ? (
              <p>{aiSummary}</p>
            ) : (
              <p className="placeholder">Need a summary of your recent logs? Ask our AI assistant.</p>
            )}
          </div>
          <button 
            className="btn btn-outline" 
            onClick={generateAiSummary}
            disabled={loadingAi}
          >
            {loadingAi ? 'Analyzing...' : 'Generate Summary'}
          </button>
        </div>
      </div>

      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content glass-card">
            <h3>Log New Symptom</h3>
            <form onSubmit={handleAddSymptom}>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea 
                  placeholder="E.g. Mild headache, feverish..."
                  value={newSymptom.description}
                  onChange={(e) => setNewSymptom({...newSymptom, description: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Severity (1-10): {newSymptom.severity}</label>
                <input 
                  type="range" 
                  min="1" 
                  max="10" 
                  value={newSymptom.severity}
                  onChange={(e) => setNewSymptom({...newSymptom, severity: parseInt(e.target.value)})}
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Log</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        .patient-dashboard {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }
        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .page-header h1 { font-size: 2rem; }
        .page-header p { color: var(--secondary); }
        
        .dashboard-grid {
          display: grid;
          grid-template-columns: 1.5fr 1fr;
          gap: 1.5rem;
        }
        
        .chart-section, .ai-assistant-section {
          padding: 1.5rem;
        }
        
        .ai-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }
        
        .ai-content {
          min-height: 120px;
          margin-bottom: 1.5rem;
          line-height: 1.6;
          font-size: 0.95rem;
        }
        
        .placeholder { color: var(--secondary); font-style: italic; }
        
        .alert-card {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          border-radius: var(--radius-md);
          margin-bottom: 1rem;
          font-weight: 500;
        }
        .alert-card.warning {
          background: #fffbeb;
          border: 1px solid #fde68a;
          color: #92400e;
        }
        
        .modal-overlay {
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(0,0,0,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }
        .modal-content {
          width: 90%;
          max-width: 500px;
          padding: 2rem;
        }
        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 1rem;
          margin-top: 2rem;
        }
      `}</style>
    </div>
  );
};

export default PatientDashboard;
