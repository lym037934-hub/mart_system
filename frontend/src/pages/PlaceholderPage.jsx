import Card from '../components/ui/Card.jsx'

function PlaceholderPage({ title }) {
  return (
    <Card>
      <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
      <p className="mt-2 text-sm text-gray-500">This page is ready for its feature implementation.</p>
    </Card>
  )
}

export default PlaceholderPage
