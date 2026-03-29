import FileIngestUpload from '../components/FileIngestUpload.jsx'
import PageHeader from '../components/PageHeader.jsx'

export default function Upload() {
  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Data"
        title="Upload & ingest"
        description="Upload a text or PDF file. Content is extracted as text and sent to the ingest API for structured transactions."
      />

      <FileIngestUpload />
    </div>
  )
}
