import { useState } from 'react'
import Tabs from '../../components/ui/Tabs.jsx'
import { useStore } from '../../context/StoreContext.jsx'
import { useAuth } from '../../context/useAuth.js'
import CurrentStockTab from './CurrentStockTab.jsx'
import MovementHistoryTab from './MovementHistoryTab.jsx'

function InventoryPage({ readOnly = false }) {
  const { user } = useAuth()
  const { products, stockMovements, adjustStock } = useStore()
  const [activeTab, setActiveTab] = useState('current-stock')
  const tabs = [
    { key: 'current-stock', label: 'Current stock' },
    { key: 'movement-history', label: 'Movement history' },
  ]

  if (readOnly) {
    return (
      <CurrentStockTab
        products={products}
        adjustStock={adjustStock}
        user={user}
        readOnly
      />
    )
  }

  return (
    <section className="space-y-5">
      <style>{`
        #inventory-tabs [role="tab"][aria-selected="true"] {
          border-color: #16a34a;
          color: #15803d;
        }
      `}</style>
      <div id="inventory-tabs">
        <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
      </div>
      <div role="tabpanel">
        {activeTab === 'current-stock' ? (
          <CurrentStockTab
            products={products}
            adjustStock={adjustStock}
            user={user}
          />
        ) : (
          <MovementHistoryTab movements={stockMovements} />
        )}
      </div>
    </section>
  )
}

export default InventoryPage
