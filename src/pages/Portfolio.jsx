import PageHeader from '../components/PageHeader.jsx'
import PortfolioForm from '../components/PortfolioForm.jsx'

export default function Portfolio() {
  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Research"
        title="Portfolio insights"
        description="Enter a position and run an AI-assisted risk and suggestion check."
      />

      <PortfolioForm />
    </div>
  )
}
