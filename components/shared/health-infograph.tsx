import { Check, TriangleAlert, X, CircleQuestionMark } from "lucide-react"

function resolveMode(mode: "good" | "warn" | "danger") {
    const sizeP = "40%"

    switch(mode) {
        case "good":
            return <Check className={`size-[${sizeP}] text-green-600`}/>
            break;
        case "warn":
            return <TriangleAlert className={`size-[${sizeP}] text-yellow-700`}/>
            break;
        case "danger":
            return <X className={`size-[${sizeP}]  text-red-900`}/>
            break;
        default:
            return <CircleQuestionMark className={`size-[${sizeP}] `}/>
            break;
    }
}

function resolveColor(mode: "good" | "warn" | "danger") {
    switch(mode) {
        case "good":
            return "bg-green-300"
            break;
        case "warn":
            return "bg-orange-300"
            break;
        case "danger":
            return "bg-red-400"
            break;
        default:
            return "bg-gray-300"
            break;
    }
}

export default function HealthInforgraph(   
    {
        mode,
        title,
        description
    }
    : {
        mode: "good" | "warn" | "danger",
        title: string,
        description: string
    }
) {
    return (
        <div className="flex flex-col items-center justify-center w-full gap-y-2 py-6">
            <header>
                <h1 className="text-2xl text-center font-semibold">
                    {title}
                </h1>
            </header>
            <div className={`rounded-[50%] ${resolveColor(mode)} flex aspect-square justify-center items-center w-[50%]`}>
                <div className="relative inset-0 bg-gray-100 aspect-square flex rounded-[50%] w-[80%] justify-center items-center">
                    { resolveMode(mode) }
                </div>
            </div>
            <footer className="">
                <p className="text-sm text-center text-gray-600">
                    {description}
                </p>
            </footer>
        </div>
    )
}