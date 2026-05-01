import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Member } from '@/models/Member';

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    const member = await Member.findById(id).lean();
    if (!member) return NextResponse.json({ success: false, error: 'Member not found' }, { status: 404 });
    return NextResponse.json({ success: true, data: member });
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to fetch member' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    const body = await request.json();
    const member = await Member.findByIdAndUpdate(id, body, { new: true, runValidators: true });
    if (!member) return NextResponse.json({ success: false, error: 'Member not found' }, { status: 404 });
    return NextResponse.json({ success: true, data: member });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    await Member.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: 'Member deleted' });
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to delete member' }, { status: 500 });
  }
}
