import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, Tooltip, Legend, ArcElement } from "chart.js"

ChartJS.register(
    Tooltip,
    Legend,
    ArcElement
)

export default function PieChart(
    {
        options,
        data
    } : {
        options?: {},
        data: {
            labels: string[],
            datasets : {
                label: string,
                data: unknown[],
                [key: string]: unknown
            }[]
        }
    }
) {
    return <Pie options={options} data={data}></Pie>
}