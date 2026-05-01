import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Member } from '@/models/Member';

export async function GET() {
  try {
    await connectDB();

    const [
      totalMembers,
      totalMale,
      totalFemale,
      livingMembers,
      deceasedMembers,
      generationData,
      recentMembers,
    ] = await Promise.all([
      Member.countDocuments(),
      Member.countDocuments({ gender: 'male' }),
      Member.countDocuments({ gender: 'female' }),
      Member.countDocuments({ isAlive: true }),
      Member.countDocuments({ isAlive: false }),
      Member.aggregate([{ $group: { _id: '$generation', count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
      Member.find({}).sort({ createdAt: -1 }).limit(5).lean(),
    ]);

    // Children = members who have a parentId
    const totalChildren = await Member.countDocuments({ parentId: { $ne: null } });
    const totalGenerations = generationData.length;

    const generationBreakdown = generationData.map((g) => ({
      generation: g._id,
      count: g.count,
    }));

    return NextResponse.json({
      success: true,
      data: {
        totalMembers,
        totalChildren,
        totalMale,
        totalFemale,
        totalGenerations,
        livingMembers,
        deceasedMembers,
        recentMembers,
        generationBreakdown,
      },
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to fetch stats' }, { status: 500 });
  }
}
