const styles = {
  green: 'bg-green-50 text-green-700 ring-green-600/20',
  red: 'bg-red-50 text-red-700 ring-red-600/20',
  amber: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  gray: 'bg-gray-100 text-gray-700 ring-gray-500/20',
}

const statusColor = {
  'In stock': 'green', Received: 'green', Active: 'green', Completed: 'green',
  Low: 'red', 'Out of stock': 'red', Out: 'red', Pending: 'amber',
}

function Badge({ children, color, className = '' }) {
  const tone = color ?? statusColor[children] ?? 'gray'
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${styles[tone] ?? styles.gray} ${className}`}>{children}</span>
}

export default Badge
