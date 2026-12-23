import { Helmet } from 'react-helmet-async'
import { clinicConfig } from '@/config/clinicConfig'
import { useLanguage } from '@/hooks/useLanguage'

interface SEOHeadProps {
  title: string
  description: string
  path: string
  includeClinicSchema?: boolean
  noIndex?: boolean
}

export function SEOHead({
  title,
  description,
  path,
  includeClinicSchema = false,
  noIndex = false,
}: SEOHeadProps) {
  const { language, dir } = useLanguage()
  const canonicalUrl = `${clinicConfig.siteUrl}${path === '/' ? '' : path}`
  const localeMap = { fr: 'fr_FR', en: 'en_GB', ar: 'ar_DZ' }

  const schema = includeClinicSchema
    ? {
        '@context': 'https://schema.org',
        '@type': 'Dentist',
        name: clinicConfig.brandName,
        url: canonicalUrl,
        description,
        ...(clinicConfig.contact.phone ? { telephone: clinicConfig.contact.phone } : {}),
        ...(clinicConfig.contact.email ? { email: clinicConfig.contact.email } : {}),
        ...(clinicConfig.contact.address
          ? { address: { '@type': 'PostalAddress', streetAddress: clinicConfig.contact.address } }
          : {}),
      }
    : null

  return (
    <Helmet htmlAttributes={{ lang: language, dir }}>
      <title>{title}</title>
      <meta name="description" content={description} />
      {noIndex && <meta name="robots" content="noindex,nofollow" />}
      <link rel="canonical" href={canonicalUrl} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={clinicConfig.brandName} />
      <meta property="og:locale" content={localeMap[language]} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      {schema && <script type="application/ld+json">{JSON.stringify(schema)}</script>}
    </Helmet>
  )
}

