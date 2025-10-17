import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
} from "recharts";

type MonthlyProduction = {
  month: number;
  E_m: number; // production mensuelle en Wh
};

const MONTH_LABELS = [
  "Janvier",
  "Février",
  "Mars",
  "Avril",
  "Mai",
  "Juin",
  "Juillet",
  "Août",
  "Septembre",
  "Octobre",
  "Novembre",
  "Décembre",
];

const chartConfig = {
  Janvier: {
    label: "Janvier",
    color: "var(--chart-1)",
  },
  Février: {
    label: "Février",
    color: "var(--chart-2)",
  },
  Mars: {
    label: "Mars",
    color: "var(--chart-3)",
  },
  Avril: {
    label: "Avril",
    color: "var(--chart-4)",
  },
  Mai: {
    label: "Mai",
    color: "var(--chart-5)",
  },
  Juin: {
    label: "Juin",
    color: "#76D7C4",
  },
  Juillet: {
    label: "Juillet",
    color: "#3498DB",
  },
  Août: {
    label: "Août",
    color: "#FF5733",
  },
  Septembre: {
    label: "Septembre",
    color: "#7B7D7D",
  },
  Octobre: {
    label: "Octobre",
    color: "#F39C12",
  },
  Novembre: {
    label: "Novembre",
    color: "#5DADE2",
  },
  Décembre: {
    label: "Décembre",
    color: "#2C3E50",
  },
} satisfies ChartConfig;

export const ProductionBarChart = ({ data }: { data: any }) => {
  const [formattedData, setFormattedData] = useState<any[]>([]);
  useEffect(() => {
    console.log("data received", data);
    if (!data) return;

    const monthlyData = JSON.parse(data)["outputs"]["monthly"]["fixed"];
    // On mappe les mois pour leur donner un label lisible
    setFormattedData(
      monthlyData?.map((item: any) => ({
        ...item,
        monthLabel: MONTH_LABELS[item.month - 1],
      }))
    );
  }, [data]);

  return (
    <Card className="w-full h-[calc(100%-1.8rem)]">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">
          Production mensuelle du module (Wh)
        </CardTitle>
      </CardHeader>
      <CardContent className="px-2 sm:p-2">
        <ChartContainer config={chartConfig}>
            <BarChart
              data={formattedData}
              accessibilityLayer
              height={300}
              margin={{
                left: 12,
                right: 12,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="monthLabel"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                // minTickGap={32}
              />
              <YAxis unit="Wh" axisLine={false} tickMargin={8} />
              <Tooltip content={<ChartTooltipContent />} />
              <Legend />
              <Bar dataKey="E_m" name="Production (Wh)">
                {formattedData?.length > 0 &&
                  formattedData?.map((entry: any, index: number) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={
                        chartConfig[
                          entry.monthLabel as keyof typeof chartConfig
                        ].color
                      }
                    />
                  ))}
              </Bar>
            </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
};
