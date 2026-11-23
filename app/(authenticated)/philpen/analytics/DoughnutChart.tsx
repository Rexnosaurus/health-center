import { Doughnut, Pie } from "react-chartjs-2";
import { Chart as ChartJS, Tooltip, Legend, ArcElement } from "chart.js"

ChartJS.register(
    Tooltip,
    Legend,
    ArcElement
)

export default function DoughnutChart(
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
    return <Doughnut options={options} data={data}></Doughnut>
}