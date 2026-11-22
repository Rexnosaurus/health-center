import { Info } from "lucide-react";

export default function DataFieldView(
    { label, value, units, hint, hintCapitalized = true, className } :
    {   label: string,
        value: string,
        units?: string,
        hint?: string,
        hintCapitalized?: boolean,
        className?: string 
    }
) {
    // Foramt:
    /*
        Label (hint)
        | Text Box |
    */

    return (
        <div className={`flex flex-col w-full h-fit ${ className }`}>
            <span className="flex flex-row items-end gap-1 select-none w-fit">
                <h2 className="text-xs font-medium uppercase leading-relaxed text-black/70">{ label }</h2>
                <h3 className={`text-xs font-medium ${hintCapitalized ? "capitalize" : ""} leading-relaxed text-black/65 ${hint ? "" : "hidden"}`}>{`(${ hint })`}</h3>
            </span>

            <div className="grid grid-cols-[1fr_auto] items-center min-h-10 h-fit w-full px-4 bg-white border border-slate-300 rounded-lg">
                <p className="w-full">{ value }</p>
                <p className="w-fit font-sm text-black/40">{ units }</p>
            </div>
        </div>
    )
}