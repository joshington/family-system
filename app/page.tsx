'use client';

import { useEffect, useState } from 'react';
import { Users, Baby, TreePine, Heart, Skull, GitBranch, UserPlus } from 'lucide-react';
import StatCard from '@/components/dashboard/StatCard';
import { DashboardStats, Member } from '@/types';
import Link from 'next/link';

function getInitials(m: Member) {
  return `${m.firstName[0]}${m.lastName[0]}`.toUpperCase();
}

function getAge(dob?: string) {
  if (!dob) return null;
  const diff = Date.now() - new Date(dob).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/stats')
      .then((r) => r.json())
      .then((d) => { if (d.success) setStats(d.data); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-amber-300 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p style={{ fontFamily: 'Cormorant Garamond, serif', color: '#9a8a72', fontSize: '1.1rem' }}>
            Loading family data…
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-10 animate-fade-up">
        <p className="text-xs font-medium uppercase tracking-widest mb-1" style={{ color: '#c9a84c' }}>
          Family Management
        </p>
        <h1 className="text-5xl font-light mb-2" style={{ fontFamily: 'Cormorant Garamond, serif', color: '#1a1209' }}>
          Dashboard
        </h1>
        <p className="text-sm" style={{ color: '#9a8a72' }}>
          An overview of your family registry
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        <StatCard label="Total Members" value={stats?.totalMembers ?? 0}
          icon={<Users size={22} />} color="#c9a84c" delay={0} />
        <StatCard label="Children" value={stats?.totalChildren ?? 0}
          icon={<Baby size={22} />} color="#7a8c6e" delay={100} />
        <StatCard label="Generations" value={stats?.totalGenerations ?? 0}
          icon={<GitBranch size={22} />} color="#9a7a2e" delay={200} />
        <StatCard label="Living Members" value={stats?.livingMembers ?? 0}
          icon={<Heart size={22} />} color="#c4572a" delay={300}
          sub={`${stats?.deceasedMembers ?? 0} deceased`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-10">
        <StatCard label="Male Members" value={stats?.totalMale ?? 0}
          icon={<Users size={22} />} color="#4a7c9e" delay={100} />
        <StatCard label="Female Members" value={stats?.totalFemale ?? 0}
          icon={<Users size={22} />} color="#c4729e" delay={200} />
        <StatCard label="Deceased" value={stats?.deceasedMembers ?? 0}
          icon={<Skull size={18} />} color="#9a8a72" delay={300} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 rounded-2xl p-6 card-shadow animate-fade-up delay-400"
          style={{ background: '#fff' }}>
          <h2 className="text-2xl font-light mb-5" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            By Generation
          </h2>
          {stats?.generationBreakdown?.length ? (
            <div className="space-y-3">
              {stats.generationBreakdown.map((g) => {
                const pct = Math.round((g.count / (stats.totalMembers || 1)) * 100);
                return (
                  <div key={g.generation}>
                    <div className="flex justify-between text-xs mb-1" style={{ color: '#9a8a72' }}>
                      <span>Generation {g.generation}</span>
                      <span>{g.count} members</span>
                    </div>
                    <div className="h-1.5 rounded-full" style={{ background: '#f0ebe0' }}>
                      <div className="h-1.5 rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #c9a84c, #9a7a2e)' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm" style={{ color: '#c9b896' }}>No data yet. Add your first member!</p>
          )}
        </div>

        <div className="lg:col-span-2 rounded-2xl p-6 card-shadow animate-fade-up delay-500"
          style={{ background: '#fff' }}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-2xl font-light" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              Recently Added
            </h2>
            <Link href="/members"
              className="text-xs font-medium uppercase tracking-widest transition-colors"
              style={{ color: '#c9a84c' }}>
              View All →
            </Link>
          </div>

          {stats?.recentMembers?.length ? (
            <div className="space-y-3">
              {stats.recentMembers.map((m) => (
                <Link key={m._id} href={`/members/${m._id}`}
                  className="flex items-center gap-4 p-3 rounded-xl transition-colors"
                  style={{ background: 'transparent' }}>
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0"
                    style={{
                      background: m.gender === 'male' ? '#dbeafe' : m.gender === 'female' ? '#fce7f3' : '#f0ebe0',
                      color: m.gender === 'male' ? '#1d4ed8' : m.gender === 'female' ? '#be185d' : '#4a3728',
                    }}>
                    {getInitials(m)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: '#1a1209' }}>
                      {m.firstName} {m.lastName}
                    </p>
                    <p className="text-xs" style={{ color: '#9a8a72' }}>
                      {m.role} · Gen {m.generation}
                      {m.dateOfBirth ? ` · ${getAge(m.dateOfBirth)} yrs` : ''}
                    </p>
                  </div>
                  <span className="text-xs px-2 py-1 rounded-full"
                    style={{
                      background: m.isAlive ? '#dcfce7' : '#f3f4f6',
                      color: m.isAlive ? '#15803d' : '#6b7280',
                    }}>
                    {m.isAlive ? 'Living' : 'Deceased'}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <TreePine size={32} className="mx-auto mb-3" style={{ color: '#d6c9b0' }} />
              <p className="text-sm mb-4" style={{ color: '#9a8a72' }}>
                No members yet. Start building your family tree.
              </p>
              <Link href="/members/add"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white"
                style={{ background: 'linear-gradient(135deg, #c9a84c, #9a7a2e)' }}>
                <UserPlus size={15} />
                Add First Member
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
