import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Navbar from '@organisms/Navbar'
import Footer from '@organisms/Footer'
import ArticleCard from '@organisms/ArticleCard'
import Heading from '@atoms/Heading'
import Text from '@atoms/Text'
import Button from '@atoms/Button'
import Image from '@atoms/Image'
import { SEO } from '@atoms'
import { PortableText } from '@portabletext/react'
import { cmsService } from '../../services/cmsService'
import { urlFor } from '../../sanityClient'
import './ArticleDetailPage.css'

/**
 * ArticleDetailPage - Individual blog post page
 */
const ptComponents = {
  types: {
    image: ({ value }) => {
      if (!value?.asset?._ref) {
        return null;
      }
      return (
        <div className="article-detail__inline-image">
          <img
            src={urlFor(value).fit('max').auto('format').url()}
            alt={value.alt || 'Article image'}
            loading="lazy"
          />
          {value.caption && <p className="article-detail__image-caption">{value.caption}</p>}
        </div>
      );
    }
  },
  block: {
    h1: ({ children }) => <h1 className="article-detail__h1">{children}</h1>,
    h2: ({ children }) => <h2 className="article-detail__h2">{children}</h2>,
    h3: ({ children }) => <h3 className="article-detail__h3">{children}</h3>,
    h4: ({ children }) => <h4 className="article-detail__h4">{children}</h4>,
    normal: ({ children }) => <p className="article-detail__p">{children}</p>,
    blockquote: ({ children }) => <blockquote className="article-detail__blockquote">{children}</blockquote>,
  },
  list: {
    bullet: ({ children }) => <ul className="article-detail__ul">{children}</ul>,
    number: ({ children }) => <ol className="article-detail__ol">{children}</ol>,
  },
  listItem: ({ children }) => <li className="article-detail__li">{children}</li>,
  marks: {
    link: ({ value, children }) => {
      const href = value?.href || '#'
      const isExternal = href.startsWith('http') || href.startsWith('//')
      return (
        <a
          href={href}
          className="article-detail__link"
          {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {children}
        </a>
      )
    },
  },
};

function ArticleDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [article, setArticle] = useState(null)
  const [relatedArticles, setRelatedArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [shareMessage, setShareMessage] = useState(null)
  const relatedGridRef = useRef(null)
  const pageRef = useRef(null)

  // Scroll to top when component mounts or article changes
  useEffect(() => {
    // Use requestAnimationFrame to ensure scroll happens after render
    requestAnimationFrame(() => {
      window.scrollTo(0, 0)
      document.documentElement.scrollTop = 0
      document.body.scrollTop = 0

      // Also scroll the smooth-content wrapper
      const smoothContent = document.getElementById('smooth-content')
      const smoothWrapper = document.getElementById('smooth-wrapper')
      if (smoothContent) smoothContent.scrollTop = 0
      if (smoothWrapper) smoothWrapper.scrollTop = 0

      // Scroll the page ref element
      if (pageRef.current) {
        pageRef.current.scrollIntoView({ behavior: 'instant' })
      }
    })
  }, [id])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const articleData = await cmsService.getArticleById(id)

        if (!articleData) {
          navigate('/articles')
          return
        }

        setArticle(articleData)

        // Fetch related articles
        const allArticles = await cmsService.getArticles()

        // 1. Get articles in same category (excluding current)
        let related = allArticles.filter(a =>
          a.id !== articleData.id && a.category === articleData.category
        )

        // 2. If less than 3, add other articles (excluding current and already added)
        if (related.length < 3) {
          const others = allArticles.filter(a =>
            a.id !== articleData.id &&
            a.category !== articleData.category
          )
          related = [...related, ...others]
        }

        // 3. Take exactly 3
        setRelatedArticles(related.slice(0, 3))
      } catch (error) {
        console.error('Error fetching article:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [id, navigate])

  // Share article
  const handleShare = async () => {
    const shareData = {
      title: article.title,
      text: article.excerpt || article.title,
      url: window.location.href
    }

    try {
      if (navigator.share) {
        await navigator.share(shareData)
      } else {
        await navigator.clipboard.writeText(window.location.href)
        setShareMessage('Link copied!')
        setTimeout(() => setShareMessage(null), 2500)
      }
    } catch (err) {
      // User cancelled share or clipboard failed — try fallback
      if (err.name !== 'AbortError') {
        try {
          await navigator.clipboard.writeText(window.location.href)
          setShareMessage('Link copied!')
          setTimeout(() => setShareMessage(null), 2500)
        } catch {
          setShareMessage('Copy the URL from the address bar')
          setTimeout(() => setShareMessage(null), 3000)
        }
      }
    }
  }

  // Scroll related articles
  const scrollRelated = (direction) => {
    if (!relatedGridRef.current) return
    const scrollAmount = relatedGridRef.current.offsetWidth * 0.8
    relatedGridRef.current.scrollBy({
      left: direction === 'next' ? scrollAmount : -scrollAmount,
      behavior: 'smooth'
    })
  }

  if (loading) {
    return (
      <div className="loading">
        <div className="loading__spinner"></div>
      </div>
    )
  }

  if (!article) return null

  const articleUrl = `https://www.building.uk.com/articles/${article.id || id}`

  const seoTitle = article.seo?.metaTitle || article.title
  const seoDescription = article.seo?.metaDescription || article.excerpt || ''
  const ogImageUrl = article.imageRef
    ? urlFor(article.imageRef).width(1200).height(630).fit('crop').auto('format').url()
    : article.image

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    'headline': article.title,
    'url': articleUrl,
    'mainEntityOfPage': {
      '@type': 'WebPage',
      '@id': articleUrl
    },
    'image': ogImageUrl || article.image,
    'author': {
      '@type': 'Person',
      'name': article.author || 'BuildingUK Team'
    },
    'publisher': {
      '@type': 'Organization',
      'name': 'BuildingUK',
      'logo': {
        '@type': 'ImageObject',
        'url': 'https://www.building.uk.com/images/BuildingUK-LogoMark.png'
      }
    },
    'datePublished': article.date,
    'description': seoDescription
  }

  return (
    <div className="article-detail-page" ref={pageRef}>
      <SEO
        title={seoTitle}
        description={seoDescription}
        image={ogImageUrl}
        imageAlt={article.title}
        url={articleUrl}
        type="article"
        schema={articleSchema}
      />
      <Navbar />

      <main>
        <div className="article-detail__hero">
          <div className="container article-detail__container">
            <header className="article-detail__header">
              <div className="article-detail__main-image">
                <Image src={article.image} alt={article.title} />
              </div>
            </header>
          </div>
        </div>

        <article className="article-detail section">
          <div className="container article-detail__container">
            <Heading level={1} variant="section" className="article-detail__title">
              {article.title}
            </Heading>
            <div className="article-detail__meta">
              <div className="article-detail__meta-left">
                <Heading level={2} variant="section" className="article-detail__excerpt">
                  {article.excerpt}
                </Heading>
              </div>

              <div className="article-detail__meta-right">
                <span className="article-detail__author">By {article.author}</span>
                <span className="article-detail__date">{article.date}</span>
                <div className="article-detail__share-wrapper">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="article-detail__share-btn"
                    onClick={handleShare}
                  >
                    SHARE ↗
                  </Button>
                  {shareMessage && (
                    <span className="article-detail__share-toast">{shareMessage}</span>
                  )}
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="article-detail__content">
              {article.content ? (
                <PortableText value={article.content} components={ptComponents} />
              ) : null}
            </div>
          </div>
        </article>

        {/* Related Articles */}
        <section className="related-articles section--light">
          <div className="container">
            <div className="related-articles__header">
              <Heading level={2} variant="section">Related Articles</Heading>
              <div className="related-articles__nav">
                <button
                  className="related-articles__nav-btn"
                  onClick={() => scrollRelated('prev')}
                  aria-label="Previous related articles"
                >←</button>
                <button
                  className="related-articles__nav-btn"
                  onClick={() => scrollRelated('next')}
                  aria-label="Next related articles"
                >→</button>
              </div>
            </div>

            <div className="related-articles__grid" ref={relatedGridRef}>
              {relatedArticles.map(item => (
                <ArticleCard key={item.id} article={item} />
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default ArticleDetailPage

