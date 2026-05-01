export interface Member {
  _id: string;
  firstName: string;
  lastName: string;
  middleName?: string;
  gender: 'male' | 'female' | 'other';
  dateOfBirth?: string;
  dateOfDeath?: string;
  isAlive: boolean;
  phone?: string;
  email?: string;
  address?: string;
  occupation?: string;
  bio?: string;
  photo?: string;
  parentId?: string | null;
  spouseId?: string | null;
  generation: number;
  role: 'patriarch' | 'matriarch' | 'parent' | 'child' | 'spouse';
  createdAt: string;
  updatedAt: string;
}

export interface FamilyTreeNode {
  name: string;
  id: string;
  gender: string;
  generation: number;
  role: string;
  isAlive: boolean;
  occupation?: string;
  children?: FamilyTreeNode[];
  attributes?: Record<string, string>;
}

export interface DashboardStats {
  totalMembers: number;
  totalChildren: number;
  totalMale: number;
  totalFemale: number;
  totalGenerations: number;
  recentMembers: Member[];
  generationBreakdown: { generation: number; count: number }[];
  livingMembers: number;
  deceasedMembers: number;
}

export interface MemberFormData {
  firstName: string;
  lastName: string;
  middleName?: string;
  gender: 'male' | 'female' | 'other';
  dateOfBirth?: string;
  phone?: string;
  email?: string;
  address?: string;
  occupation?: string;
  bio?: string;
  parentId?: string;
  spouseId?: string;
  role: 'patriarch' | 'matriarch' | 'parent' | 'child' | 'spouse';
}
