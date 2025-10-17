
const KpiCard = ({icon,label,value}) =>{
    return (
        <div className="bg-white rounded-lg shadow p-4 flex items-center gap-4">
            <div className="p-3 rounded bg-gray-100">{icon}</div>
            <div>
                <div className="text-xs text-gray-500">{label}</div>
                <div className="text-lg font-semibold text-gray-900">{value}</div>
            </div>
        </div>
    )
}

export default KpiCard;