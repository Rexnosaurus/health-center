import { Info } from "lucide-react";

export default function DataFieldView(
    { label, value, units, infoTip, className } : { label: string, value: string, units?: string, infoTip?: string, className?: string }
) {
    // Foramt:
    /*
        Label
        | Text Box |
    */

    return (
        <div className={`flex flex-col w-fit h-fit ${ className }`}>
            <div className="flex flex-row relative px-1 mx-1 mr-4 mb-[-0.5rem] bg-gray-100 z-1 items-center">
                <h2 className="w-fit text-xs text-gray-500">{ label }</h2>
                <div className={`${ infoTip ? "flex aspect-square h-fit max-h-4 w-fit justify-center items-center" : "hidden"}`} title={ infoTip }>
                    <Info className={`text-gray-400 aspect-square ml-1 h-fit`}/>
                </div>
            </div>
            <div className="flex flex-row gap-1 px-3 py-[0.375rem] border-2 border-gray-200 border-b-blue-300 rounded-md shadow-sm">
                <h1 className="w-full text-sm">
                    { value }
                </h1>
                <h1 className="w-fit text-sm text-right text-gray-600">
                    { units }
                </h1>
            </div>
        </div>
    )
}