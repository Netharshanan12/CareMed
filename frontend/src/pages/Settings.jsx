import React, { useState, useEffect } from 'react';
import { Bell, Shield, User, Save, ToggleLeft, ToggleRight } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://knbtifrtswccfxnoaymv.supabase.co';
const supabaseKey = 'sb_publishable_wpzK9ny7mIeUermZDefzkQ_oPUsr6Pi';
const supabase = createClient(supabaseUrl, supabaseKey);

const Settings = () => {
  const [settings, setSettings] = useState({ alerts_enabled: true });
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    
    const { data: profileData } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    setProfile(profileData);

    const { data: settingsData } = await supabase.from('user_settings').select('*').eq('user_id', user.id).single();
    if (settingsData) setSettings(settingsData);
    else {
      // Create default settings if not exists
      await supabase.from('user_settings').insert([{ user_id: user.id, alerts_enabled: true }]);
    }
  };

  const handleToggleAlerts = async () => {
    const newValue = !settings.alerts_enabled;
    setSettings({ ...settings, alerts_enabled: newValue });
    
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from('user_settings').update({ alerts_enabled: newValue }).eq('user_id', user.id);
  };

  return (
    <div className="settings-page">
      <header className="page-header">
        <h1>Settings</h1>
        <p>Manage your account preferences and notifications.</p>
      </header>

      <div className="settings-grid">
        <div className="settings-section glass-card">
          <div className="section-header">
            <User size={20} color="var(--primary)" />
            <h3>Profile Information</h3>
          </div>
          <div className="profile-preview">
            <div className="avatar-large">{profile?.full_name?.charAt(0)}</div>
            <div className="profile-info">
              <h4>{profile?.full_name}</h4>
              <p>{profile?.role} Account</p>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input value={profile?.email || 'user@example.com'} disabled />
          </div>
        </div>

        <div className="settings-section glass-card">
          <div className="section-header">
            <Bell size={20} color="var(--primary)" />
            <h3>Notification Preferences</h3>
          </div>
          <div className="toggle-option" onClick={handleToggleAlerts}>
            <div className="option-info">
              <h4>Health Alerts</h4>
              <p>Receive automated alerts when persistent symptoms or risks are detected.</p>
            </div>
            <div className="toggle-icon">
              {settings.alerts_enabled ? 
                <ToggleRight size={32} color="var(--primary)" /> : 
                <ToggleLeft size={32} color="var(--secondary)" />
              }
            </div>
          </div>
          
          <div className="toggle-option">
            <div className="option-info">
              <h4>Prescription Reminders</h4>
              <p>Get notified when a new prescription is issued.</p>
            </div>
            <div className="toggle-icon">
              <ToggleRight size={32} color="var(--primary)" />
            </div>
          </div>
        </div>

        <div className="settings-section glass-card">
          <div className="section-header">
            <Shield size={20} color="var(--primary)" />
            <h3>Security</h3>
          </div>
          <button className="btn btn-outline w-full">Change Password</button>
          <button className="btn btn-outline w-full mt-2">Two-Factor Authentication</button>
        </div>
      </div>

      <style jsx>{`
        .settings-page { display: flex; flex-direction: column; gap: 2rem; }
        .settings-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
        .settings-section { padding: 1.5rem; }
        
        .profile-preview { display: flex; align-items: center; gap: 1.5rem; margin-bottom: 2rem; padding-bottom: 1.5rem; border-bottom: 1px solid var(--border); }
        .avatar-large { width: 64px; height: 64px; border-radius: 50%; background: var(--primary); color: white; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; font-weight: 700; }
        .profile-info h4 { margin: 0; font-size: 1.1rem; }
        .profile-info p { margin: 0; color: var(--secondary); font-size: 0.85rem; text-transform: capitalize; }
        
        .toggle-option { display: flex; justify-content: space-between; align-items: center; padding: 1rem; border: 1px solid var(--border); border-radius: var(--radius-md); margin-bottom: 1rem; cursor: pointer; transition: all 0.2s; }
        .toggle-option:hover { border-color: var(--primary); background: var(--background); }
        .option-info h4 { margin: 0; font-size: 0.95rem; }
        .option-info p { margin: 0; font-size: 0.8rem; color: var(--secondary); max-width: 240px; }
        
        .mt-2 { margin-top: 0.75rem; }
        .w-full { width: 100%; }
      `}</style>
    </div>
  );
};

export default Settings;
