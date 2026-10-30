export default async function RecentActivities() {
    return(
        <div className="min-h-0 flex 1 overflow-y-auto">
            <table className="w-full text-sm">
                <thead className="sticky top-0 bg-white">
                    <tr>
                        <th>Col1</th>
                        <th>Col2</th>
                        <th>Col3</th>
                    </tr>
                </thead>
                <tbody className="divide-y">
                    <tr>
                        <td>TestVal1</td>
                        <td>TestVal2</td>
                        <td>TestVal3</td>
                    </tr>
                </tbody>
            </table>
        </div>
    )
}