import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

// POST /api/profile — create user on register
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { supabaseId, username, email } = body;

    const user = await prisma.user.upsert({
      where: { supabaseId },
      update: {},
      create: {
        supabaseId,
        username,
        email,
        currency: "IDR",
        language: "en",
      },
    });

    // Also create default budget
    const now = new Date();
    await prisma.budget.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        amount: 1000000,
        month: now.getMonth() + 1,
        year: now.getFullYear(),
      },
    });

    return NextResponse.json({ data: user });
  } catch (error) {
    console.error("POST /api/profile error:", error);
    return NextResponse.json({ error: "Failed to create user" }, { status: 500 });
  }
}

// GET /api/profile
export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();

    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let user = await prisma.user.findUnique({
      where: { supabaseId: authUser.id },
    });

    if (!user) {
      const email = authUser.email || "user@example.com";
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        user = await prisma.user.update({ where: { email }, data: { supabaseId: authUser.id } });
      } else {
        user = await prisma.user.create({
          data: {
            supabaseId: authUser.id,
            email,
            username: email.split("@")[0] || "User",
            currency: "IDR",
            language: "en",
          },
        });
      }
    }

    return NextResponse.json({ data: user });
  } catch (error) {
    console.error("GET /api/profile error:", error);
    return NextResponse.json({ error: "Failed to fetch profile" }, { status: 500 });
  }
}

// PATCH /api/profile
export async function PATCH(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();

    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { username, currency, language, darkMode, notifEnabled, avatarUrl } = body;

    const updateData = {
      ...(username !== undefined && { username }),
      ...(currency !== undefined && { currency }),
      ...(language !== undefined && { language }),
      ...(darkMode !== undefined && { darkMode }),
      ...(notifEnabled !== undefined && { notifEnabled }),
      ...(avatarUrl !== undefined && { avatarUrl }),
    };

    let user = await prisma.user.findUnique({ where: { supabaseId: authUser.id } });
    if (!user) {
      const email = authUser.email || "user@example.com";
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        user = await prisma.user.update({ where: { email }, data: { supabaseId: authUser.id, ...updateData } });
      } else {
        user = await prisma.user.create({
          data: {
            supabaseId: authUser.id,
            email,
            username: email.split("@")[0] || "User",
            ...updateData,
          },
        });
      }
    } else {
      user = await prisma.user.update({
        where: { supabaseId: authUser.id },
        data: updateData,
      });
    }

    return NextResponse.json({ data: user });
  } catch (error) {
    console.error("PATCH /api/profile error:", error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
