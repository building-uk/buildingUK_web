import { useState, useEffect } from 'react'
import {
  Navbar,
  PageHero,
  ArticleGallery,
  ContactSection,
  Footer
} from '@organisms/index'
import { SEO } from '@atoms'
import { cmsService } from '../../services/cmsService'
import './ArticlesPage.css'

/**
 * ArticlesPage - Blog listing page
 */
function ArticlesPage() {
  const [data, setData] = useState({
    hero: null,
    articles: [],
    contact: null
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const fullData = await cmsService.getArticlesFullPage()

        setData({
          hero: fullData.hero,
          articles: fullData.articles,
          contact: fullData.contact
        })
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="loading">
        <div className="loading__spinner"></div>
      </div>
    )
  }

  return (
    <div className="articles-page">
      <SEO 
        title="Articles & Insights"
        description="Stay updated with news, expert renovation advice, and fire door compliance guides from BuildingUK builders in Central London."
        image={data.hero?.backgroundImage}
        imageAlt="BuildingUK Articles & Insights"
      />
      <Navbar />

      <main>
        <PageHero
          title={data.hero?.title || 'Articles & Insights'}
          backgroundImage={data.hero?.backgroundImage || '/images/articles-hero-bg.jpg'}
        />

        <ArticleGallery articles={data.articles} />

        <ContactSection contactData={data.contact} />
      </main>

      <Footer />
    </div>
  )
}

export default ArticlesPage
