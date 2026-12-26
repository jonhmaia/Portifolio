import { getTranslations, setRequestLocale } from 'next-intl/server'
import { getCachedHomepageData, getCachedSkills } from '@/lib/supabase/cached'
import { ImmersiveHero } from '@/components/home/immersive-hero'
import { RiverJourney } from '@/components/home/river-journey'
import { fallbackSkills, type HomeSkill } from '@/components/home/skills'
import { HomeExperience } from '@/components/home/home-experience'
import styles from '@/components/blog/editorial.module.css'

interface HomeProps {
  params: Promise<{ locale: string }>
}

export default async function Home({ params }: HomeProps) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('home')
  const isEnglish = locale === 'en'
  const hasSupabaseEnvironment = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )

  const [dbHome, dbSkills] = (await Promise.all([
    (hasSupabaseEnvironment ? getCachedHomepageData() : Promise.resolve(null)).catch((error) => {
      console.error('Error fetching homepage data from cache:', error)
      return null
    }),
    (hasSupabaseEnvironment ? getCachedSkills() : Promise.resolve([])).catch((error) => {
      console.error('Error fetching skills from cache:', error)
      return []
    }),
  ])) as [Record<string, string | null> | null, HomeSkill[]]

  const name = dbHome?.[isEnglish ? 'name_en' : 'name_pt'] || t('hero.title')
  const location = dbHome?.[isEnglish ? 'location_en' : 'location_pt'] || t('hero.location')
  const role = dbHome?.[isEnglish ? 'role_en' : 'role_pt'] || t('hero.role')
  const aboutTitle = dbHome?.[isEnglish ? 'about_title_en' : 'about_title_pt'] || t('about.title')
  const aboutHeading = aboutTitle.toLowerCase() === t('about.title').toLowerCase() ? t('about.subtitle') : aboutTitle
  const avatarUrl = '/joao-maia.jpg'
  const email = dbHome?.email || 'contato@maiainteligencia.com'
  const githubUrl = dbHome?.github_url || 'https://github.com/jonhmaia'
  const linkedinUrl = dbHome?.linkedin_url || 'https://www.linkedin.com/in/joaomarcosmaia'
  const introduction = dbHome?.[isEnglish ? 'about_subtitle_en' : 'about_subtitle_pt'] || t('about.introduction')
  const bio = dbHome?.[isEnglish ? 'bio_en' : 'bio_pt']
    || [t('bio.p1'), t('bio.p2'), t('bio.p3')].join('\n\n')

  const skills = dbSkills.length ? dbSkills : fallbackSkills

  return (
    <main className={styles.homePage}>
      <RiverJourney />
      <ImmersiveHero locale={locale} name={name} role={role} tagline={t('hero.tagline')} location={location} />
      <div className={styles.shell}>
        <HomeExperience
          locale={locale}
          name={name}
          aboutTitle={aboutHeading}
          introduction={introduction}
          bioMarkdown={bio}
          avatarUrl={avatarUrl}
          email={email}
          githubUrl={githubUrl}
          linkedinUrl={linkedinUrl}
          skills={skills}
        />
      </div>
    </main>
  )
}
