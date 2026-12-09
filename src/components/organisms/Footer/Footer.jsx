import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '@atoms/Icon'
import { cmsService } from '@/services/cmsService'
import './Footer.css'

/**
 * Footer organism - Site footer with newsletter
 */
function Footer() {
  const currentYear = new Date().getFullYear()
  const [companyInfo, setCompanyInfo] = useState(null)
  const [footerData, setFooterData] = useState({
    links: [
      { to: '/', label: 'Home' },
      { to: '/about', label: 'Company' },
      { to: '/services', label: 'Services' },
      { to: '/projects', label: 'Projects' },
      { to: '/articles', label: 'Blog' },
      { to: '/contact', label: 'Contact Us' },
    ],
    infoLinks: [
      { to: '/terms', label: 'Terms and conditions' },
      { to: '/privacy', label: 'Privacy Policy' },
      { to: '/health-safety', label: 'Health & Safety' },
      { to: '/our-commitments', label: 'Our Commitments' },
    ],
    contact: {
      email: 'info@building.uk.com',
      phone: '0787 920 8628',
      address: ["18 Spring Street", "London, W2 3RA"],
      social: [
        { platform: 'Instagram', url: 'https://www.instagram.com/buildinguk_ltd' },
        { platform: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61595826434466' }
      ]
    },
    accreditations: [
      {
        logo: '/images/which-trusted-trader.svg',
        altText: 'Which? Trusted Trader',
        url: 'https://trustedtraders.which.co.uk/businesses/buildinguk-ltd/'
      }
    ]
  })

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [settings, links, contact] = await Promise.all([
          cmsService.getSiteSettings(),
          cmsService.getFooterLinks(),
          cmsService.getContactInfo()
        ])

        if (settings) {
          setCompanyInfo({
            name: 'BuildingUK',
            logo: settings.logo || '/images/BuildingUK-Footer.png',
            tagline: settings.tagline || 'Leading the way in sustainable construction and innovative architectural solutions across the UK.'
          })
        }

        if (links) {
          setFooterData(prev => ({
            ...prev,
            links: links.main,
            infoLinks: links.info
          }))
        }

        const whichTraderAccreditation = {
          logo: '/images/which-trusted-trader.svg',
          altText: 'Which? Trusted Trader',
          url: 'https://trustedtraders.which.co.uk/businesses/buildinguk-ltd/'
        }

        if (settings?.accreditations && settings.accreditations.length > 0) {
          // Ensure Which? Trusted Trader is in accreditations if not already present
          const hasWhich = settings.accreditations.some(
            acc => acc.altText?.toLowerCase().includes('which') || acc.logo?.includes('which')
          )
          setFooterData(prev => ({
            ...prev,
            accreditations: hasWhich ? settings.accreditations : [...settings.accreditations, whichTraderAccreditation]
          }))
        } else {
          setFooterData(prev => ({
            ...prev,
            accreditations: [whichTraderAccreditation]
          }))
        }

        if (contact) {
          setFooterData(prev => ({
            ...prev,
            contact: {
              email: contact.contact?.lines?.[1] || 'info@building.uk.com',
              phone: contact.contact?.lines?.[0] || '0787 920 8628',
              address: contact.address?.lines || ["18 Spring Street", "London, W2 3RA"],
              social: contact.social
            }
          }))
        }
      } catch (error) {
        console.error('Error fetching footer data:', error)
        setCompanyInfo({
          name: 'BuildingUK',
          tagline: 'Leading the way in sustainable construction and innovative architectural solutions across the UK.'
        })
      }
    }
    fetchData()
  }, [])

  return (
    <footer className="footer section--dark">
      <div className="footer__container container">
        {/* Logo and description */}
        <div className="footer__brand">
          <Link to="/" className="footer__logo">
            {companyInfo?.logo ? (
              <img src={companyInfo.logo} alt={companyInfo.name || "BuildingUK"} />
            ) : (
              <div className="navbar__logo-placeholder">BuildingUK</div>
            )}
          </Link>
          <p className="footer__description">
            {companyInfo?.tagline || "Leading the way in sustainable construction and innovative architectural solutions across the UK."}
          </p>

          {/* Contact Details */}
          <div className="footer__contact-details">
            <div className="footer__contact-item">
              <Icon name="mapPin" size={16} />
              <span>{footerData.contact.address.join(', ')}</span>
            </div>
            <div className="footer__contact-item">
              <Icon name="phone" size={16} />
              <a href={`tel:${footerData.contact.phone}`}>{footerData.contact.phone}</a>
            </div>
            <div className="footer__contact-item">
              <Icon name="mail" size={16} />
              <a href={`mailto:${footerData.contact.email}`}>{footerData.contact.email}</a>
            </div>
          </div>

          {/* Contact */}
          <div className="footer__social">
            <span className="footer__social-label">Follow Us</span>
            <div className="footer__social-icons">
              {footerData.contact.social.map((social, i) => (
                <a
                  key={i}
                  href={social.url}
                  aria-label={social.platform}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon name={social.platform.toLowerCase()} size={20} />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Links */}
        <div className="footer__links">
          <span className="footer__heading">Links</span>
          <ul>
            {footerData.links.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="footer__link">{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Information */}
        <div className="footer__info">
          <span className="footer__heading">Information</span>
          <ul>
            {footerData.infoLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="footer__link">{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Accreditations - Above Divider */}
      {footerData.accreditations?.length > 0 && (
        <div className="container">
          <div className="footer__accreditations">
            {footerData.accreditations.map((acc, i) => {
              const content = <img src={acc.logo} alt={acc.altText || 'Accreditation'} />;
              return acc.url ? (
                <a key={i} href={acc.url} target="_blank" rel="noopener noreferrer" className="footer__accreditation">
                  {content}
                </a>
              ) : (
                <div key={i} className="footer__accreditation">
                  {content}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="footer__bottom container">
        <span className="footer__copyright">
          {currentYear} All rights reserved | Company Registration No: 08129683 in England and Wales
        </span>
      </div>
    </footer >
  )
}

export default Footer
