function Tabs({ tabs, activeTab, onChange, className = '' }) {
  return (
    <div role="tablist" className={`flex gap-1 overflow-x-auto border-b border-gray-200 ${className}`}>
      {tabs.map((tab) => {
        const key = typeof tab === 'string' ? tab : tab.key
        const label = typeof tab === 'string' ? tab : tab.label
        const active = activeTab === key
        return (
          <button key={key} type="button" role="tab" aria-selected={active} onClick={() => onChange(key)} className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium ${active ? 'border-red-600 text-red-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            {label}
          </button>
        )
      })}
    </div>
  )
}

export default Tabs
