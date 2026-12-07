function Input({ label, id, className = '', ...props }) {
  const inputId = id ?? props.name
  return (
    <label htmlFor={inputId} className="block space-y-1.5">
      {label && <span className="text-sm font-medium text-gray-700">{label}</span>}
      <input id={inputId} className={`w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100 ${className}`} {...props} />
    </label>
  )
}

export default Input
