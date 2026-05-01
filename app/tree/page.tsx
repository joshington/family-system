'use client';

import { useEffect, useState, useRef } from 'react';
import { Member, FamilyTreeNode } from '@/types';
import Link from 'next/link';
import { ZoomIn, ZoomOut, RefreshCw, Users } from 'lucide-react';

function buildTree(members: Member[]): FamilyTreeNode[] {
  const roots = members.filter(m => !m.parentId);
  
  function buildNode(m: Member): FamilyTreeNode {
    const kids = members.filter(k => k.parentId === m._id);
    return {
      name: `${m.firstName} ${m.lastName}`,
      id: m._id,
      gender: m.gender,
      generation: m.generation,
      role: m.role,
      isAlive: m.isAlive,
      occupation: m.occupation,
      children: kids.length > 0 ? kids.map(buildNode) : undefined,
    };
  }
  
  return roots.map(buildNode);
}

function countDescendants(node: FamilyTreeNode): number {
  if (!node.children || node.children.length === 0) return 0;
  return node.children.length + node.children.reduce((sum, c) => sum + countDescendants(c), 0);
}

const roleColors: Record<string, string> = {
  patriarch: '#9a7a2e', matriarch: '#c4729e', parent: '#4a7c9e', child: '#7a8c6e', spouse: '#c4572a',
};

function TreeNode({ node, level = 0, onSelect }: {
  node: FamilyTreeNode;
  level?: number;
  onSelect: (n: FamilyTreeNode) => void;
}) {
  const [expanded, setExpanded] = useState(level < 2);
  const hasChildren = node.children && node.children.length > 0;
  const genderBg = node.gender === 'male' ? '#dbeafe' : node.gender === 'female' ? '#fce7f3' : '#f0ebe0';
  const genderColor = node.gender === 'male' ? '#1d4ed8' : node.gender === 'female' ? '#be185d' : '#4a3728';
  const initials = node.name.split(' ').map(p => p[0]).join('').substring(0, 2).toUpperCase();

  return (
    <div className="select-none">
      <div className="flex items-center gap-0 group">
        {/* Connector lines */}
        {level > 0 && (
          <div style={{ width: `${level * 20}px`, height: '1px', borderTop: '1px dashed #e8d5a3', marginRight: '8px', flexShrink: 0 }} />
        )}

        {/* Node card */}
        <div
          className="flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all my-1"
          style={{
            background: '#fff',
            border: `1.5px solid ${hasChildren ? '#e8dfc8' : '#f0ebe0'}`,
            boxShadow: '0 1px 4px rgba(26,18,9,0.06)',
          }}
          onClick={() => onSelect(node)}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.borderColor = '#c9a84c';
            (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 12px rgba(201,168,76,0.15)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.borderColor = hasChildren ? '#e8dfc8' : '#f0ebe0';
            (e.currentTarget as HTMLElement).style.boxShadow = '0 1px 4px rgba(26,18,9,0.06)';
          }}>
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0"
            style={{ background: genderBg, color: genderColor, fontFamily: 'Cormorant Garamond, serif', fontSize: '0.95rem' }}>
            {initials}
          </div>
          <div>
            <p className="text-sm font-medium leading-tight" style={{ color: '#1a1209' }}>{node.name}</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-xs px-1.5 py-0.5 rounded-full"
                style={{ background: `${roleColors[node.role] || '#c9a84c'}18`, color: roleColors[node.role] || '#c9a84c', fontSize: '0.65rem' }}>
                {node.role}
              </span>
              <span className="text-xs" style={{ color: '#c9b896' }}>Gen {node.generation}</span>
              {!node.isAlive && <span className="text-xs" style={{ color: '#9ca3af' }}>†</span>}
            </div>
          </div>

          {hasChildren && (
            <button
              onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }}
              className="ml-2 w-5 h-5 rounded-full flex items-center justify-center text-xs flex-shrink-0 transition-colors"
              style={{ background: expanded ? '#c9a84c' : '#f0ebe0', color: expanded ? '#fff' : '#9a7a2e' }}>
              {expanded ? '−' : '+'}
            </button>
          )}
        </div>
      </div>

      {/* Children */}
      {hasChildren && expanded && (
        <div style={{ paddingLeft: `${(level + 1) * 20 + 8}px`, borderLeft: '1px dashed #e8d5a3', marginLeft: `${level * 20 + 46}px` }}>
          {node.children!.map((child) => (
            <TreeNode key={child.id} node={child} level={level + 1} onSelect={onSelect} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function TreePage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [tree, setTree] = useState<FamilyTreeNode[]>([]);
  const [selected, setSelected] = useState<FamilyTreeNode | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/members')
      .then(r => r.json())
      .then(d => {
        if (d.success) {
          setMembers(d.data);
          setTree(buildTree(d.data));
        }
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-end justify-between mb-10 animate-fade-up">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest mb-1" style={{ color: '#c9a84c' }}>
            Lineage
          </p>
          <h1 className="text-5xl font-light" style={{ fontFamily: 'Cormorant Garamond, serif', color: '#1a1209' }}>
            Family Tree
          </h1>
          <p className="text-sm mt-1" style={{ color: '#9a8a72' }}>
            {members.length} members across {[...new Set(members.map(m => m.generation))].length} generations
          </p>
        </div>
        <Link href="/members/add"
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-white"
          style={{ background: 'linear-gradient(135deg, #c9a84c, #9a7a2e)' }}>
          + Add Member
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-amber-300 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : tree.length === 0 ? (
        <div className="text-center py-20 rounded-2xl card-shadow" style={{ background: '#fff' }}>
          <Users size={40} className="mx-auto mb-4" style={{ color: '#d6c9b0' }} />
          <p className="text-lg mb-2" style={{ fontFamily: 'Cormorant Garamond, serif', color: '#9a8a72' }}>
            Your family tree is empty
          </p>
          <Link href="/members/add"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white mt-2"
            style={{ background: 'linear-gradient(135deg, #c9a84c, #9a7a2e)' }}>
            Add First Member
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Tree View */}
          <div className="lg:col-span-2 rounded-2xl p-6 card-shadow animate-fade-up delay-100"
            style={{ background: '#fff', maxHeight: '75vh', overflowY: 'auto' }}>
            <div className="flex items-center justify-between mb-4 pb-4" style={{ borderBottom: '1px solid #f0ebe0' }}>
              <h2 className="text-xl font-light" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                Tree View
              </h2>
              <span className="text-xs" style={{ color: '#9a8a72' }}>Click a node to see details</span>
            </div>
            <div className="space-y-1">
              {tree.map(root => (
                <TreeNode key={root.id} node={root} level={0} onSelect={setSelected} />
              ))}
            </div>
          </div>

          {/* Detail Panel */}
          <div className="space-y-4">
            {selected ? (
              <div className="rounded-2xl p-6 card-shadow animate-fade-in" style={{ background: '#fff' }}>
                <div className="flex items-center gap-3 mb-5 pb-5" style={{ borderBottom: '1px solid #f0ebe0' }}>
                  <div className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-semibold"
                    style={{
                      background: selected.gender === 'male' ? '#dbeafe' : selected.gender === 'female' ? '#fce7f3' : '#f0ebe0',
                      color: selected.gender === 'male' ? '#1d4ed8' : selected.gender === 'female' ? '#be185d' : '#4a3728',
                      fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem',
                    }}>
                    {selected.name.split(' ').map(p => p[0]).join('').substring(0, 2)}
                  </div>
                  <div>
                    <h3 className="font-light text-xl" style={{ fontFamily: 'Cormorant Garamond, serif', color: '#1a1209' }}>
                      {selected.name}
                    </h3>
                    <p className="text-xs" style={{ color: '#9a8a72' }}>{selected.role}</p>
                  </div>
                </div>
                <div className="space-y-2.5">
                  {[
                    ['Generation', `Generation ${selected.generation}`],
                    ['Gender', selected.gender.charAt(0).toUpperCase() + selected.gender.slice(1)],
                    ['Status', selected.isAlive ? 'Living' : 'Deceased'],
                    ['Occupation', selected.occupation],
                    ['Descendants', countDescendants(selected) + ' members'],
                  ].filter(([,v]) => v).map(([k, v]) => (
                    <div key={k} className="flex justify-between text-sm">
                      <span style={{ color: '#9a8a72' }}>{k}</span>
                      <span style={{ color: '#1a1209', fontWeight: 500 }}>{v}</span>
                    </div>
                  ))}
                </div>
                <Link href={`/members/${selected.id}`}
                  className="mt-5 flex items-center justify-center w-full py-2.5 rounded-xl text-sm font-medium"
                  style={{ background: '#f0ebe0', color: '#4a3728' }}>
                  View Full Profile →
                </Link>
              </div>
            ) : (
              <div className="rounded-2xl p-6 card-shadow" style={{ background: '#fff' }}>
                <p className="text-sm text-center py-4" style={{ color: '#c9b896' }}>
                  Select a member from the tree to see details.
                </p>
              </div>
            )}

            {/* Generation Legend */}
            <div className="rounded-2xl p-6 card-shadow animate-fade-up delay-200" style={{ background: '#fff' }}>
              <h3 className="text-lg font-light mb-4" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                Role Legend
              </h3>
              <div className="space-y-2">
                {Object.entries(roleColors).map(([role, color]) => (
                  <div key={role} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ background: color }} />
                    <span className="text-xs capitalize" style={{ color: '#4a3728' }}>{role}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
