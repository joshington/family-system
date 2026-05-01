'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ChevronLeft, Phone, Mail, MapPin, Briefcase, Users, Calendar, Trash2, GitBranch } from 'lucide-react';
import Link from 'next/link';
import { Member } from '@/types';

function getAge(dob?: string) {
  if (!dob) return null;
  return Math.floor((Date.now() - new Date(dob).getTime()) / (1000 * 60 * 60 * 24 * 365.25));
}

const roleColors: Record<string, string> = {
  patriarch: '#9a7a2e', matriarch: '#c4729e', parent: '#4a7c9e', child: '#7a8c6e', spouse: '#c4572a',
};

export default function MemberDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [member, setMember] = useState<Member | null>(null);
  const [parent, setParent] = useState<Member | null>(null);
  const [spouse, setSpouse] = useState<Member | null>(null);
  const [children, setChildren] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`/api/members/${id}`).then(r => r.json()),
      fetch('/api/members').then(r => r.json()),
    ]).then(([detail, all]) => {
      if (detail.success) {
        const m: Member = detail.data;
        setMember(m);
        if (all.success) {
          const allMembers: Member[] = all.data;
          if (m.parentId) setParent(allMembers.find(x => x._id === m.parentId) || null);
          if (m.spouseId) setSpouse(allMembers.find(x => x._id === m.spouseId) || null);
          setChildren(allMembers.filter(x => x.parentId === m._id));
        }
      }
    }).finally(() => setLoading(false));
  }, [id]);

  const deleteMember = async () => {
    if (!confirm('Delete this member?')) return;
    await fetch(`/api/members/${id}`, { method: 'DELETE' });
    router.push('/members');
  };

  if (loading) return (
    <div className="flex items-center justify-center h-screen">
      <div className="w-8 h-8 border-2 border-amber-300 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!member) return (
    <div className="p-8 text-center">
      <p style={{ color: '#9a8a72' }}>Member not found.</p>
      <Link href="/members" className="text-sm mt-2 inline-block" style={{ color: '#c9a84c' }}>← Back</Link>
    </div>
  );

  const initials = `${member.firstName[0]}${member.lastName[0]}`.toUpperCase();
  const age = getAge(member.dateOfBirth);

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-6 animate-fade-up">
        <Link href="/members" className="inline-flex items-center gap-1 text-xs mb-4" style={{ color: '#9a8a72' }}>
          <ChevronLeft size={14} /> Back to Members
        </Link>
      </div>

      {/* Hero Card */}
      <div className="rounded-2xl p-8 card-shadow mb-6 animate-fade-up"
        style={{ background: 'linear-gradient(135deg, #1a1209 0%, #2d2015 100%)' }}>
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-semibold flex-shrink-0"
            style={{
              background: member.gender === 'male' ? 'rgba(219,234,254,0.2)' : 'rgba(252,231,243,0.2)',
              color: '#e8d5a3',
              fontFamily: 'Cormorant Garamond, serif',
              border: '2px solid rgba(201,168,76,0.3)',
            }}>
            {initials}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <span className="text-xs px-2.5 py-1 rounded-full"
                style={{ background: `${roleColors[member.role] || '#c9a84c'}30`, color: '#e8d5a3' }}>
                {member.role}
              </span>
              <span className="text-xs px-2.5 py-1 rounded-full"
                style={{ background: 'rgba(201,168,76,0.15)', color: '#c9a84c' }}>
                Generation {member.generation}
              </span>
            </div>
            <h1 className="text-4xl font-light text-white"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              {member.firstName} {member.middleName ? `${member.middleName} ` : ''}{member.lastName}
            </h1>
            {member.occupation && (
              <p className="text-sm mt-1" style={{ color: '#9a8a72' }}>{member.occupation}</p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-xs px-3 py-1.5 rounded-full text-center"
              style={{
                background: member.isAlive ? 'rgba(220,252,231,0.15)' : 'rgba(243,244,246,0.1)',
                color: member.isAlive ? '#86efac' : '#9ca3af',
              }}>
              {member.isAlive ? 'Living' : 'Deceased'}
            </span>
            {age && (
              <span className="text-xs text-center" style={{ color: '#7a6a55' }}>
                {age} years old
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Details */}
        <div className="lg:col-span-2 space-y-5">
          {/* Contact */}
          <div className="rounded-2xl p-6 card-shadow animate-fade-up delay-100" style={{ background: '#fff' }}>
            <h2 className="text-xl font-light mb-4" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              Contact Details
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: <Phone size={15} />, label: 'Phone', val: member.phone },
                { icon: <Mail size={15} />, label: 'Email', val: member.email },
                { icon: <MapPin size={15} />, label: 'Address', val: member.address },
                { icon: <Briefcase size={15} />, label: 'Occupation', val: member.occupation },
                { icon: <Calendar size={15} />, label: 'Date of Birth', val: member.dateOfBirth ? new Date(member.dateOfBirth).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : null },
              ].map(({ icon, label, val }) => val ? (
                <div key={label} className="flex items-start gap-3">
                  <span className="mt-0.5 flex-shrink-0" style={{ color: '#c9a84c' }}>{icon}</span>
                  <div>
                    <p className="text-xs font-medium" style={{ color: '#9a8a72' }}>{label}</p>
                    <p className="text-sm" style={{ color: '#1a1209' }}>{val}</p>
                  </div>
                </div>
              ) : null)}
            </div>
          </div>

          {/* Bio */}
          {member.bio && (
            <div className="rounded-2xl p-6 card-shadow animate-fade-up delay-200" style={{ background: '#fff' }}>
              <h2 className="text-xl font-light mb-3" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                Biography
              </h2>
              <p className="text-sm leading-relaxed" style={{ color: '#4a3728', fontFamily: 'Cormorant Garamond, serif', fontSize: '1rem' }}>
                {member.bio}
              </p>
            </div>
          )}
        </div>

        {/* Family Links */}
        <div className="space-y-5">
          {/* Family */}
          <div className="rounded-2xl p-6 card-shadow animate-fade-up delay-200" style={{ background: '#fff' }}>
            <h2 className="text-xl font-light mb-4" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              Family Links
            </h2>
            <div className="space-y-3">
              {parent && (
                <Link href={`/members/${parent._id}`} className="flex items-center gap-3 p-2 rounded-lg transition-colors hover:bg-stone-50">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold"
                    style={{ background: '#dbeafe', color: '#1d4ed8' }}>
                    {parent.firstName[0]}{parent.lastName[0]}
                  </div>
                  <div>
                    <p className="text-xs font-medium" style={{ color: '#9a8a72' }}>Parent</p>
                    <p className="text-sm" style={{ color: '#1a1209' }}>{parent.firstName} {parent.lastName}</p>
                  </div>
                </Link>
              )}
              {spouse && (
                <Link href={`/members/${spouse._id}`} className="flex items-center gap-3 p-2 rounded-lg hover:bg-stone-50">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold"
                    style={{ background: '#fce7f3', color: '#be185d' }}>
                    {spouse.firstName[0]}{spouse.lastName[0]}
                  </div>
                  <div>
                    <p className="text-xs font-medium" style={{ color: '#9a8a72' }}>Spouse</p>
                    <p className="text-sm" style={{ color: '#1a1209' }}>{spouse.firstName} {spouse.lastName}</p>
                  </div>
                </Link>
              )}
              {children.length > 0 && (
                <div>
                  <p className="text-xs font-medium mb-2" style={{ color: '#9a8a72' }}>
                    Children ({children.length})
                  </p>
                  {children.map(c => (
                    <Link key={c._id} href={`/members/${c._id}`}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-stone-50">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold"
                        style={{ background: '#dcfce7', color: '#15803d' }}>
                        {c.firstName[0]}{c.lastName[0]}
                      </div>
                      <p className="text-sm" style={{ color: '#1a1209' }}>{c.firstName} {c.lastName}</p>
                    </Link>
                  ))}
                </div>
              )}
              {!parent && !spouse && children.length === 0 && (
                <p className="text-sm" style={{ color: '#c9b896' }}>No family links yet.</p>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="rounded-2xl p-5 card-shadow animate-fade-up delay-300" style={{ background: '#fff' }}>
            <h2 className="text-xl font-light mb-4" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              Actions
            </h2>
            <div className="space-y-2">
              <Link href="/tree"
                className="flex items-center gap-2 w-full px-4 py-2.5 rounded-xl text-sm font-medium"
                style={{ background: '#f0ebe0', color: '#4a3728' }}>
                <GitBranch size={15} />
                View Family Tree
              </Link>
              <Link href="/members/add"
                className="flex items-center gap-2 w-full px-4 py-2.5 rounded-xl text-sm font-medium"
                style={{ background: '#f0ebe0', color: '#4a3728' }}>
                <Users size={15} />
                Add Family Member
              </Link>
              <button
                onClick={deleteMember}
                className="flex items-center gap-2 w-full px-4 py-2.5 rounded-xl text-sm font-medium"
                style={{ background: '#fee2e2', color: '#dc2626' }}>
                <Trash2 size={15} />
                Delete Member
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
