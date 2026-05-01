
'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Save, User, Camera, X } from 'lucide-react';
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
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    middleName: '',
    gender: 'male',
    dateOfBirth: '',
    dateOfDeath: '',
    phone: '',
    email: '',
    address: '',
    occupation: '',
    bio: '',
    parentId: '',
    spouseId: '',
    role: 'child',
    isAlive: true,
    photo: '',
  });

  useEffect(() => {
    fetch('/api/members').then(r => r.json()).then(d => { if (d.success) setMembers(d.data); });
  }, []);

  const set = (field: string, value: unknown) =>
    setForm(prev => ({ ...prev, [field]: value }));

  // Convert uploaded image to base64 and store it
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError('Photo must be under 2MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setPhotoPreview(base64);
      set('photo', base64);
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    setPhotoPreview('');
    set('photo', '');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Calculate lifespan preview
  const getLifespan = () => {
    if (!form.dateOfBirth) return null;
    const start = new Date(form.dateOfBirth);
    const end = form.isAlive ? new Date() : (form.dateOfDeath ? new Date(form.dateOfDeath) : null);
    if (!end) return null;
    return Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 365.25));
  };

  const handleSubmit = async () => {
    if (!form.firstName || !form.lastName) {
      setError('First and last name are required.');
      return;
    }
    if (!form.isAlive && !form.dateOfDeath) {
      setError('Please provide the date of death for a deceased member.');
      return;
    }
    setSaving(true);
    setError('');
    const payload = {
      ...form,
      parentId: form.parentId || null,
      spouseId: form.spouseId || null,
      dateOfBirth: form.dateOfBirth || undefined,
      dateOfDeath: !form.isAlive && form.dateOfDeath ? form.dateOfDeath : undefined,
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

  const lifespan = getLifespan();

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

        {/* ── Photo + Avatar Preview ── */}
        <div className="flex items-center gap-6 mb-8 pb-8" style={{ borderBottom: '1px solid #f0ebe0' }}>
          {/* Photo upload circle */}
          <div className="relative flex-shrink-0">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center overflow-hidden cursor-pointer"
              style={{
                background: photoPreview ? 'transparent' : (form.gender === 'male' ? '#dbeafe' : form.gender === 'female' ? '#fce7f3' : '#f0ebe0'),
                color: form.gender === 'male' ? '#1d4ed8' : form.gender === 'female' ? '#be185d' : '#4a3728',
                border: '2px dashed #e8dfc8',
              }}
              onClick={() => fileInputRef.current?.click()}>
              {photoPreview ? (
                <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
              ) : form.firstName ? (
                <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', fontWeight: 600 }}>
                  {form.firstName[0]}{form.lastName[0] || ''}
                </span>
              ) : (
                <User size={30} />
              )}
            </div>
            {/* Camera badge */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 w-7 h-7 rounded-full flex items-center justify-center"
              style={{ background: '#c9a84c', color: '#fff', border: '2px solid #fff' }}>
              <Camera size={13} />
            </button>
            {/* Remove photo */}
            {photoPreview && (
              <button
                type="button"
                onClick={removePhoto}
                className="absolute top-0 right-0 w-6 h-6 rounded-full flex items-center justify-center"
                style={{ background: '#dc2626', color: '#fff', border: '2px solid #fff' }}>
                <X size={11} />
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoChange}
            />
          </div>

          <div className="flex-1">
            <p className="font-medium" style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.3rem', color: '#1a1209' }}>
              {form.firstName || form.lastName ? `${form.firstName} ${form.lastName}`.trim() : 'New Family Member'}
            </p>
            <p className="text-xs mt-0.5" style={{ color: '#9a8a72' }}>
              {form.role} · Generation will be auto-assigned
            </p>
            {lifespan !== null && (
              <p className="text-xs mt-1.5 px-2.5 py-1 rounded-full inline-block"
                style={{
                  background: form.isAlive ? '#dcfce7' : '#f3f4f6',
                  color: form.isAlive ? '#15803d' : '#6b7280',
                }}>
                {form.isAlive ? `${lifespan} years old` : `Lived ${lifespan} years`}
                {!form.isAlive && form.dateOfBirth && form.dateOfDeath
                  ? ` (${new Date(form.dateOfBirth).getFullYear()} – ${new Date(form.dateOfDeath).getFullYear()})`
                  : ''}
              </p>
            )}
            <p className="text-xs mt-1" style={{ color: '#c9b896' }}>
              Click the circle to upload a photo (max 2MB)
            </p>
          </div>
        </div>

        {/* ── Personal Info ── */}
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
            <select
              style={inputStyle}
              value={form.isAlive ? 'alive' : 'deceased'}
              onChange={e => {
                const alive = e.target.value === 'alive';
                setForm(prev => ({ ...prev, isAlive: alive, dateOfDeath: alive ? '' : prev.dateOfDeath }));
              }}>
              <option value="alive">Living</option>
              <option value="deceased">Deceased</option>
            </select>
          </Field>

          {/* Date of death — only shown when deceased */}
          {!form.isAlive && (
            <div className="col-span-2">
              <div className="p-4 rounded-xl" style={{ background: '#fef3cd', border: '1px solid #f0d080' }}>
                <Field label="Date of Death *">
                  <input
                    type="date"
                    style={{ ...inputStyle, background: '#fffbf0' }}
                    value={form.dateOfDeath}
                    max={new Date().toISOString().split('T')[0]}
                    onChange={e => set('dateOfDeath', e.target.value)}
                  />
                </Field>
                {form.dateOfBirth && form.dateOfDeath && (
                  <p className="text-xs mt-2" style={{ color: '#92713a' }}>
                    ✦ Lived for <strong>{getLifespan()} years</strong>
                    {' '}({new Date(form.dateOfBirth).getFullYear()} – {new Date(form.dateOfDeath).getFullYear()})
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ── Contact & Work ── */}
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

        {/* ── Family Relationships ── */}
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

        {/* ── Biography ── */}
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

        {/* ── Submit ── */}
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