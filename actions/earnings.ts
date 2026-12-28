// app/actions/earnings.ts
"use server";

import { db } from "@/lib/db";
import { auth } from "@clerk/nextjs/server";

const monthKey = new Intl.DateTimeFormat("en-CA", {
	timeZone: "Asia/Kolkata",
	year: "numeric",
	month: "2-digit",
});

export async function getMonthlyEarnings(sheetId: string) {
	const { userId } = await auth();
	if (!userId) throw new Error("Unauthorized");

	const rows = await db.earning.findMany({
		where: { sheetId, userId },
		select: {
			date: true,
			investedAmount: true,
			returnAmount: true,
			fees: true,
		},
		orderBy: { date: "asc" },
	});

	if (rows.length === 0) return [];

	// sum in paise to avoid floating point errors
	const totals = new Map<string, number>();

	for (const r of rows) {
		const key = monthKey.format(r.date).slice(0, 7); // "2026-12"
		const pl = r.returnAmount.minus(r.investedAmount).minus(r.fees);
		totals.set(key, (totals.get(key) ?? 0) + Math.round(Number(pl) * 100));
	}

	// include months with no entries as 0
	const keys = [...totals.keys()].sort();
	let [year, month] = keys[0].split("-").map(Number);
	const last = keys[keys.length - 1];
	const result: { month: string; earning: number }[] = [];

	while (true) {
		const key = `${year}-${String(month).padStart(2, "0")}`;
		result.push({
			month: new Date(year, month - 1).toLocaleString("en-IN", {
				month: "short",
				year: "2-digit",
			}),
			earning: (totals.get(key) ?? 0) / 100,
		});
		if (key === last) break;
		month++;
		if (month > 12) {
			month = 1;
			year++;
		}
	}

	return result;
}
