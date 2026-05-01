'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Save, User } from 'lucide-react';
import Link from 'next/link';
import { Member } from '@/types';

const inputStyle = {
  width: '100%',
  padding: '10px 14px',
  borderRadius: '10px',
  border: '1px solid #e8dfc8',
  background: '#fff',
  color: '#1a1209',
  fontFamily: 'DM Sans, sans-serif',
  fontSize: '0.875rem',
  outline: 'none',
};

const labelStyle = {
  display: 'block',
  fontSize: '0.75rem',
  fontWeight: 500 as const,
  marginBottom: '6px',
  color: '#7a6a55',
  textTransform: 'uppercase' as const,
  letterSpacing: '0.05em',
};

// Defined OUTSIDE the page component — prevents remount on every keystroke
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      {children}
    </div>
  );
}

export default function AddMemberPage() {
  const router = useRouter();
  const [members, setMembers] = useState<Member[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    middleName: '',
    gender: 'male',
    dateOfBirth: '',
    phone: '',
    email: '',
    address: '',
    occupation: '',
    bio: '',
    parentId: '',
    spouseId: '',
    role: 'child',
    isAlive: true,
  });

  useEffect(() => {
    fetch('/api/members').then(r => r.json()).then(d => { if (d.success) setMembers(d.data); });
  }, []);

  const set = (field: string, value: unknown) =>
    setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async () => {
    if (!form.firstName || !form.lastName) {
      setError('First and last name are required.');
      return;
    }
    setSaving(true);
    setError('');
    const payload = {
      ...form,
      parentId: form.parentId || null,
      spouseId: form.spouseId || null,
      dateOfBirth: form.dateOfBirth || undefined,
    };
    const res = await fetch('/api/members', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setSaving(false);
    if (data.success) {
      router.push('/members');
    } else {
      setError(data.error || 'Failed to save member.');
    }
  };

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="mb-8 animate-fade-up">
        <Link href="/members"
          className="inline-flex items-center gap-1 text-xs mb-4 transition-opacity hover:opacity-70"
          style={{ color: '#9a8a72' }}>
          <ChevronLeft size={14} /> Back to Members
        </Link>
        <p className="text-xs font-medium uppercase tracking-widest mb-1" style={{ color: '#c9a84c' }}>
          Registry
        </p>
        <h1 className="text-5xl font-light" style={{ fontFamily: 'Cormorant Garamond, serif', color: '#1a1209' }}>
          Add New Member
        </h1>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-xl text-sm" style={{ background: '#fee2e2', color: '#dc2626' }}>
          {error}
        </div>
      )}

      <div className="rounded-2xl p-8 card-shadow animate-fade-up delay-100" style={{ background: '#fff' }}>
        {/* Avatar Preview */}
        <div className="flex items-center gap-4 mb-8 pb-8" style={{ borderBottom: '1px solid #f0ebe0' }}>
          <div className="w-16 h-16 rounded-full flex items-center justify-center"
            style={{
              background: form.gender === 'male' ? '#dbeafe' : form.gender === 'female' ? '#fce7f3' : '#f0ebe0',
              color: form.gender === 'male' ? '#1d4ed8' : form.gender === 'female' ? '#be185d' : '#4a3728',
            }}>
            {form.firstName ? (
              <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', fontWeight: 600 }}>
                {form.firstName[0]}{form.lastName[0] || ''}
              </span>
            ) : (
              <User size={28} />
            )}
          </div>
          <div>
            <p className="font-medium" style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.2rem', color: '#1a1209' }}>
              {form.firstName || form.lastName
                ? `${form.firstName} ${form.lastName}`.trim()
                : 'New Family Member'}
            </p>
            <p className="text-xs" style={{ color: '#9a8a72' }}>
              {form.role} · Generation will be auto-assigned
            </p>
          </div>
        </div>

        {/* Personal Info */}
        <h3 className="text-lg font-light mb-4" style={{ fontFamily: 'Cormorant Garamond, serif', color: '#4a3728' }}>
          Personal Information
        </h3>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Field label="First Name *">
            <input style={inputStyle} value={form.firstName} onChange={e => set('firstName', e.target.value)} placeholder="John" />
          </Field>
          <Field label="Last Name *">
            <input style={inputStyle} value={form.lastName} onChange={e => set('lastName', e.target.value)} placeholder="Doe" />
          </Field>
          <Field label="Middle Name">
            <input style={inputStyle} value={form.middleName} onChange={e => set('middleName', e.target.value)} placeholder="Optional" />
          </Field>
          <Field label="Gender">
            <select style={inputStyle} value={form.gender} onChange={e => set('gender', e.target.value)}>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </Field>
          <Field label="Date of Birth">
            <input type="date" style={inputStyle} value={form.dateOfBirth} onChange={e => set('dateOfBirth', e.target.value)} />
          </Field>
          <Field label="Status">
            <select style={inputStyle} value={form.isAlive ? 'alive' : 'deceased'} onChange={e => set('isAlive', e.target.value === 'alive')}>
              <option value="alive">Living</option>
              <option value="deceased">Deceased</option>
            </select>
          </Field>
        </div>

        {/* Contact */}
        <h3 className="text-lg font-light mb-4" style={{ fontFamily: 'Cormorant Garamond, serif', color: '#4a3728' }}>
          Contact & Work
        </h3>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Field label="Phone">
            <input style={inputStyle} value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+1 555 0000" />
          </Field>
          <Field label="Email">
            <input type="email" style={inputStyle} value={form.email} onChange={e => set('email', e.target.value)} placeholder="john@example.com" />
          </Field>
          <div className="col-span-2">
            <Field label="Occupation">
              <input style={inputStyle} value={form.occupation} onChange={e => set('occupation', e.target.value)} placeholder="e.g. Teacher, Doctor…" />
            </Field>
          </div>
          <div className="col-span-2">
            <Field label="Address">
              <input style={inputStyle} value={form.address} onChange={e => set('address', e.target.value)} placeholder="City, Country" />
            </Field>
          </div>
        </div>

        {/* Family Links */}
        <h3 className="text-lg font-light mb-4" style={{ fontFamily: 'Cormorant Garamond, serif', color: '#4a3728' }}>
          Family Relationships
        </h3>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Field label="Role in Family">
            <select style={inputStyle} value={form.role} onChange={e => set('role', e.target.value)}>
              <option value="patriarch">Patriarch</option>
              <option value="matriarch">Matriarch</option>
              <option value="parent">Parent</option>
              <option value="child">Child</option>
              <option value="spouse">Spouse</option>
            </select>
          </Field>
          <Field label="Parent">
            <select style={inputStyle} value={form.parentId} onChange={e => set('parentId', e.target.value)}>
              <option value="">— None —</option>
              {members.map(m => (
                <option key={m._id} value={m._id}>
                  {m.firstName} {m.lastName} (Gen {m.generation})
                </option>
              ))}
            </select>
          </Field>
          <div className="col-span-2">
            <Field label="Spouse">
              <select style={inputStyle} value={form.spouseId} onChange={e => set('spouseId', e.target.value)}>
                <option value="">— None —</option>
                {members.map(m => (
                  <option key={m._id} value={m._id}>
                    {m.firstName} {m.lastName}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </div>

        {/* Bio */}
        <h3 className="text-lg font-light mb-4" style={{ fontFamily: 'Cormorant Garamond, serif', color: '#4a3728' }}>
          Biography
        </h3>
        <Field label="Bio / Notes">
          <textarea
            style={{ ...inputStyle, minHeight: '100px', resize: 'vertical' }}
            value={form.bio}
            onChange={e => set('bio', e.target.value)}
            placeholder="A few words about this family member…"
          />
        </Field>

        {/* Submit */}
        <div className="flex gap-3 mt-8 pt-6" style={{ borderTop: '1px solid #f0ebe0' }}>
          <Link href="/members"
            className="flex-1 py-3 rounded-xl text-sm font-medium text-center transition-opacity hover:opacity-70"
            style={{ background: '#f0ebe0', color: '#4a3728' }}>
            Cancel
          </Link>
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            style={{ background: 'linear-gradient(135deg, #c9a84c, #9a7a2e)' }}>
            <Save size={16} />
            {saving ? 'Saving…' : 'Save Member'}
          </button>
        </div>
      </div>
    </div>
  );
}
