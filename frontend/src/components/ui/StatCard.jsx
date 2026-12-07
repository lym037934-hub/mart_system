import Card from './Card.jsx'

function StatCard({ title, value, change, icon: Icon }) {
  return (
    <Card className="flex items-start justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>
        {change && <p className="mt-2 text-xs text-gray-500">{change}</p>}
      </div>
      {Icon && <span className="rounded-xl bg-red-50 p-3 text-red-600"><Icon size={21} /></span>}
    </Card>
  )
}

export default StatCard
