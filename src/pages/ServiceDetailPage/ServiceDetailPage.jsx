import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import Navbar from '@organisms/Navbar'
import Footer from '@organisms/Footer'
import Heading from '@atoms/Heading'
import Text from '@atoms/Text'
import Image from '@atoms/Image'
import Button from '@atoms/Button'
import { SEO } from '@atoms'
import ProjectsPreview from '@organisms/ProjectsPreview'
import { PortableText } from '@portabletext/react'
import { cmsService } from '../../services/cmsService'
import { urlFor } from '../../sanityClient'
import './ServiceDetailPage.css'

/**
 * Portable Text components — maps Sanity block types to styled HTML
 */
const ptComponents = {
  block: {
    normal: ({ children }) => <p className="service-detail__para">{children}</p>,
    h2: ({ children }) => <h2 className="service-detail__rich-h2">{children}</h2>,
    h3: ({ children }) => <h3 className="service-detail__rich-h3">{children}</h3>,
  },
  list: {
    bullet: ({ children }) => <ul className="service-detail__list">{children}</ul>,
    number: ({ children }) => <ol className="service-detail__list service-detail__list--numbered">{children}</ol>,
  },
  listItem: {
    bullet: ({ children }) => <li>{children}</li>,
    number: ({ children }) => <li>{children}</li>,
  },
  marks: {
    strong: ({ children }) => <strong>{children}</strong>,
    em: ({ children }) => <em>{children}</em>,
    link: ({ value, children }) => {
      const href = value?.href || '#'
      const isExternal = href.startsWith('http') || href.startsWith('//')
      return (
        <a
          href={href}
          className="service-detail__link"
          {...(isExternal
            ? { target: '_blank', rel: 'noopener noreferrer' }
            : {})}
        >
          {children}
        </a>
      )
    },
  },
}

/**
 * ServiceDetailPage - Individual service detail page
 */
function ServiceDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [service, setService] = useState(null)
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const serviceData = await cmsService.getServiceById(id)

        if (!serviceData) {
          navigate('/services')
          return
        }

        setService(serviceData)

        // Try to fetch projects by category (service id usually matches category)
        let projectsData = await cmsService.getProjectsByCategory(id, 4)
        
        // Fallback to featured projects if none found for category
        if (!projectsData || projectsData.length === 0) {
          projectsData = await cmsService.getFeaturedProjects(4)
        }
        
        setProjects(projectsData)
      } catch (error) {
        console.error('Error fetching service:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [id, navigate])

  if (loading) {
    return (
      <div className="loading">
        <div className="loading__spinner"></div>
      </div>
    )
  }

  if (!service) return null

  const seoTitle = service.seo?.metaTitle || service.title
  const seoDescription = service.seo?.metaDescription || service.shortDescription || ''
  const ogImageUrl = service.imageRef
    ? urlFor(service.imageRef).width(1200).height(630).fit('crop').auto('format').url()
    : (service.heroImage || service.image)

  return (
    <div className="service-detail-page">
      <SEO 
        title={seoTitle}
        description={seoDescription}
        image={ogImageUrl}
        imageAlt={service.title}
        url={`https://www.building.uk.com/services/${service.id || id}`}
      />
      <Navbar />

      <main className="service-detail">
        <div className="service-detail__top section">
          <div className="container">
            {/* Back Link */}
            <Link to="/services" className="service-detail__back">
              ← Back to all services
            </Link>

            {/* Header with Image */}
            <div className="service-detail__header">
              <div className="service-detail__intro">
                <Heading level={1} variant="section" color="primary">
                  {service.title}
                </Heading>
                <Text size="base" color="muted">
                  {service.shortDescription}
                </Text>
              </div>
              <div className="service-detail__hero-image">
                <Image src={service.heroImage || service.image} alt={service.title} />
              </div>
            </div>

            {/* Content */}
            <div className="service-detail__content">
              {/* Main Description */}
<<<<<<< Updated upstream
              <div className="service-detail__rich-text">
                {Array.isArray(service.description) && service.description.length > 0
                  ? <PortableText value={service.description} components={ptComponents} />
=======
              <div className="service-detail__description">
                <Heading level={2} variant="card">
                  {service.title}
                </Heading>
                {service.description && typeof service.description === 'object' ? (
                  <PortableText value={service.description} />
                ) : Array.isArray(service.description)
                  ? service.description.map((para, index) => (
                    <Text key={index} size="base" color="dark">
                      {para}
                    </Text>
                  ))
>>>>>>> Stashed changes
                  : typeof service.description === 'string'
                    ? service.description.split('\n\n').filter(Boolean).map((para, index) => (
                      <Text key={index} size="base" color="dark">{para}</Text>
                    ))
                    : null}
              </div>

              {/* Sections */}
              {service.sections?.map((section, index) => (
                <div key={index} className="service-detail__section">
                  <Heading level={3} variant="card">
                    {section.title}
                  </Heading>
                  {section.content && typeof section.content === 'object' ? (
                    <PortableText value={section.content} />
                  ) : (
                    <Text size="base" color="dark">
                      {section.content}
                    </Text>
                  )}
                  {section.list && (
                    <ul className="service-detail__list">
                      {section.list.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  )}
                  {section.afterContent && typeof section.afterContent === 'object' ? (
                    <PortableText value={section.afterContent} />
                  ) : (
                    <Text size="base" color="dark">
                      {section.afterContent}
                    </Text>
                  )}
                </div>
              ))}

              {/* Call to Action */}
              <div className="service-detail__cta">
                <Button href="/contact" variant="primary" size="lg">
                  Contact Us
                </Button>
              </div>
            </div>
          </div>
        </div>

        <ProjectsPreview projects={projects} />
      </main>

      <Footer />
    </div>
  )
}

export default ServiceDetailPage
