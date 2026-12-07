function Select({ label, id, options = [], className = '', children, ...props }) {
  const selectId = id ?? props.name
  return (
    <label htmlFor={selectId} className="block space-y-1.5">
      {label && <span className="text-sm font-medium text-gray-700">{label}</span>}
      <select id={selectId} className={`w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 ${className}`} {...props}>
        {children ?? options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  )
}

export default Select
