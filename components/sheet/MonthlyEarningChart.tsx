"use client";

import { getMonthlyEarnings } from "@/actions/earnings";
import { useQuery } from "@tanstack/react-query";
import {
	Bar,
	BarChart,
	CartesianGrid,
	LabelList,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from "recharts";

type Props = { sheetId: string };

const inr = (v: number) => `₹${v.toLocaleString("en-IN")}`;

export function MonthlyEarningChart({ sheetId }: Props) {
	const { data = [] } = useQuery({
		queryKey: ["entries", sheetId, "monthly"],
		queryFn: () => getMonthlyEarnings(sheetId),
	});

	const chartData = data.map(d => ({
		...d,
		fill: d.earning >= 0 ? "#57c46b" : "#f0716b",
	}));

	return (
		<div className="rounded-xl border p-4">
			<h2 className="mb-4 font-medium text-green-50">Monthly Earnings</h2>
			<ResponsiveContainer width="100%" height={300}>
				<BarChart data={chartData} margin={{ top: 24, bottom: 16 }}>
					<CartesianGrid vertical={false} strokeOpacity={0.1} />
					<XAxis dataKey="month" tickLine={false} axisLine={false} />
					<YAxis
						tickFormatter={inr}
						width={80}
						tickLine={false}
						axisLine={false}
					/>
					<Bar dataKey="earning" radius={4} maxBarSize={48}>
						<LabelList
							dataKey="earning"
							position="top"
							formatter={v => inr(Number(v))}
							fill="#dcfce7"
							fontSize={14}
						/>
					</Bar>
				</BarChart>
			</ResponsiveContainer>
		</div>
	);
}
