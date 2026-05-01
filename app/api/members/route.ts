import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Member } from '@/models/Member';

export async function GET() {
  try {
    await connectDB();
    const members = await Member.find({}).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, data: members });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to fetch members' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();

    // Determine generation based on parent
    let generation = 1;
    if (body.parentId) {
      const parent = await Member.findById(body.parentId);
      if (parent) generation = parent.generation + 1;
    }

    const member = await Member.create({ ...body, generation });
    return NextResponse.json({ success: true, data: member }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create member' },
      { status: 400 }
    );
  }
}
