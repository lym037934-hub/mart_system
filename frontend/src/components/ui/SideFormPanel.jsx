import Button from './Button.jsx'
import Card from './Card.jsx'

function SideFormPanel({ title, children, onSubmit, submitLabel = 'Save', className = '' }) {
  function handleSubmit(event) {
    event.preventDefault()
    onSubmit?.(event)
  }

  return (
    <Card className={`flex flex-col ${className}`}>
      <h2 className="mb-5 text-lg font-semibold text-gray-900">{title}</h2>
      <form onSubmit={handleSubmit} className="flex flex-1 flex-col">
        <div className="flex-1 space-y-4">{children}</div>
        <Button type="submit" className="mt-6 w-full">{submitLabel}</Button>
      </form>
    </Card>
  )
}

export default SideFormPanel
