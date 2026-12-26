'use client'

import { useRef } from 'react'
import Image from 'next/image'
import ReactMarkdown from 'react-markdown'
import { ArrowUpRight, Github, Linkedin, Mail } from 'lucide-react'
import { Link } from '@/navigation'
import { SkillIcon } from './skill-icon'
import { groupSkills, type HomeSkill } from './skills'
import { gsap, useGSAP } from '@/lib/gsap/register'
import { setupHomeScroll } from './home-scroll'
import styles from './home-experience.module.css'

interface HomeExperienceProps {
  locale: string
  name: string
  aboutTitle: string
  introduction: string
  bioMarkdown: string
  avatarUrl: string
  email: string
  githubUrl: string
  linkedinUrl: string
  skills: HomeSkill[]
}

function SectionIntro({ headingId, title, introduction, image, alt = '' }: {
  headingId: string
  title: string
  introduction: string
  image: string
  alt?: string
}) {
  return (
    <>
      <div className={styles.illustration} data-scroll="painting">
        <Image src={image} alt={alt} fill sizes="(max-width: 480px) 65vw, 320px" />
      </div>
      <h2 id={headingId} data-scroll="heading">{title}</h2>
      <p className={styles.introduction} data-scroll="intro">{introduction}</p>
    </>
  )
}

export function HomeExperience({
  locale,
  name,
  aboutTitle,
  introduction,
  bioMarkdown,
  avatarUrl,
  email,
  githubUrl,
  linkedinUrl,
  skills,
}: HomeExperienceProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isEnglish = locale === 'en'

  useGSAP(() => {
    const root = rootRef.current
    if (!root) return

    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)', () => setupHomeScroll(root))
    return () => motion.revert()
  }, {
    scope: rootRef,
    dependencies: [locale, introduction, bioMarkdown, skills.length],
    revertOnUpdate: true,
  })

  const copy = isEnglish
    ? {
        expertiseLabel: 'What I do',
        expertiseIntro: 'I work with the people who run the operation, from the first prototype through rollout and support.',
        services: [
          ['Technical leadership', 'I work with product and engineering teams to set priorities, review code and decide how the architecture should evolve.', ['Tech Lead', 'Architecture', 'Code review']],
          ['Forward Deployed Engineering', 'I follow a task from start to finish with the people who do it. Together we test a prototype, then I connect it to the systems they already use.', ['Prototyping', 'APIs', 'Automation']],
          ['Applied AI', 'I build agents that retrieve information from internal sources, use tools and flag exceptions for human review.', ['Agents', 'RAG', 'LLMs']],
          ['Apps from scratch', 'I build the interface, APIs and database, automate deployment and monitor the app once people start using it.', ['Full Stack', 'Cloud', 'DevOps']],
        ] as const,
        stackLabel: 'My tech stack',
        stackIntro: 'The tools and practices I use to build software, run AI systems and lead engineering teams.',
        contactTitle: 'Let’s talk',
        contactIntro: 'Tell me about your project. I’m based in Goiânia, Brazil, and work remotely with teams around the world.',
        contactCta: 'Get in touch',
      }
    : {
        expertiseLabel: 'O que faço',
        expertiseIntro: 'Trabalho com as equipes que conhecem a operação, do primeiro protótipo à implantação e ao suporte.',
        services: [
          ['Liderança técnica', 'Alinho prioridades com produto e engenharia, reviso código e ajudo o time a decidir como a arquitetura deve evoluir.', ['Tech Lead', 'Arquitetura', 'Revisão de código']],
          ['Forward Deployed Engineering', 'Acompanho uma tarefa de ponta a ponta com quem a executa. Testamos um protótipo juntos e eu o integro aos sistemas que a equipe já usa.', ['Prototipagem', 'APIs', 'Automação']],
          ['IA aplicada', 'Desenvolvo agentes que consultam documentos internos, usam ferramentas e sinalizam exceções para revisão humana.', ['Agentes', 'RAG', 'LLMs']],
          ['Apps do zero', 'Desenvolvo a interface, as APIs e o banco de dados. Automatizo a publicação e monitoro o app depois que ele entra no ar.', ['Full Stack', 'Cloud', 'DevOps']],
        ] as const,
        stackLabel: 'Minha stack',
        stackIntro: 'Ferramentas e práticas que uso para criar produtos, operar sistemas de IA e liderar equipes de engenharia.',
        contactTitle: 'Vamos conversar?',
        contactIntro: 'Estou em Goiânia e trabalho com equipes do mundo todo. Me conte sobre o seu projeto.',
        contactCta: 'Entrar em contato',
      }

  return (
    <div className={styles.root} ref={rootRef}>
      <section id="sobre" className={`${styles.section} ${styles.about}`} aria-labelledby="about-title">
        <SectionIntro headingId="about-title" title={aboutTitle} introduction={introduction} image={avatarUrl} alt={name} />
        <div className={styles.bio}>
          <ReactMarkdown>{bioMarkdown}</ReactMarkdown>
        </div>

        <div className={styles.aboutLinks}>
          <a href={githubUrl} target="_blank" rel="noreferrer">
            <Github aria-hidden="true" size={17} /> GitHub
          </a>
          <a href={linkedinUrl} target="_blank" rel="noreferrer">
            <Linkedin aria-hidden="true" size={17} /> LinkedIn
          </a>
          <a href={`mailto:${email}`}>
            <Mail aria-hidden="true" size={17} /> E-mail
          </a>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="capabilities">
        <SectionIntro
          headingId="capabilities"
          title={copy.expertiseLabel}
          introduction={copy.expertiseIntro}
          image="/galeria/templo.webp"
        />
        <div className={styles.services}>
          {copy.services.map(([title, description, tags]) => (
            <article key={title}>
              <h3>{title}</h3>
              <p>{description}</p>
              <ul>
                {tags.map((tag) => <li key={tag}>{tag}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="stack-title">
        <SectionIntro
          headingId="stack-title"
          title={copy.stackLabel}
          introduction={copy.stackIntro}
          image="/galeria/academia.webp"
        />
        {groupSkills(skills, isEnglish).map(({ heading, items }) => (
          <div className={styles.skillGroup} key={heading}>
            <h3>{heading}</h3>
            <ul className={styles.stackList} aria-label={heading}>
              {items.map(skill => (
                <li key={skill.id || skill.name} className={styles.stackItem} data-light-icon={/^(GitHub|Cursor|MCP)$/i.test(skill.name) || undefined}>
                  <SkillIcon {...skill} />
                  <span>{skill.name}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className={`${styles.section} ${styles.contact}`} aria-labelledby="home-contact">
        <SectionIntro
          headingId="home-contact"
          title={copy.contactTitle}
          introduction={copy.contactIntro}
          image="/galeria/viagem.webp"
        />
        <Link href="/contact" className={`${styles.action} gallery-action`}>
          {copy.contactCta}
          <ArrowUpRight size={18} strokeWidth={1.7} aria-hidden="true" />
        </Link>
      </section>
    </div>
  )
}
