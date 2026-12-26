'use client'

import { fallbackSkills, type HomeSkill } from './skills'
import { SkillIcon } from './skill-icon'
import { motion } from 'framer-motion'
import { useTranslations } from 'next-intl'

type Skill = HomeSkill & { progress?: number }

export function TechSkills({ initialSkills = [] }: { initialSkills?: Skill[] }) {
  const t = useTranslations('home.techSkills')
  const displayedSkills: Skill[] = initialSkills.length > 0 ? initialSkills : fallbackSkills

  return (
    <section className="py-16 md:py-24 relative z-10 overflow-hidden">
      <div className="container px-4 md:px-6">
        
        {/* Título da Seção Centralizado */}
        <div className="flex items-center gap-3 text-foreground dark:text-white mb-16 justify-center">
          <div className="h-4 w-4 border-2 border-[#00ffcc] rounded-sm bg-[#00ffcc]/10 flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(0,255,204,0.2)]">
            <div className="h-1 w-1 bg-[#00ffcc] rounded-full" />
          </div>
          <h2 className="text-xl font-bold tracking-widest uppercase text-foreground/90 dark:text-white/95">
            {t('title', { fallback: 'Skills' })}
          </h2>
        </div>

        {/* Grid de Habilidades */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-8 gap-y-12 max-w-5xl mx-auto">
          {displayedSkills.map((skill, index) => {
            return (
              <motion.div
                key={skill.name}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                className="flex flex-col items-center justify-center space-y-4 text-center group"
              >
                {/* Nome da Skill no Topo */}
                <span className="text-[10px] md:text-xs font-bold tracking-widest text-muted-foreground/80 uppercase group-hover:text-foreground dark:group-hover:text-white transition-colors duration-300">
                  {skill.name}
                </span>

                {/* Ícone no Centro */}
                <div className="relative w-12 h-12 md:w-16 md:h-16 flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                  <SkillIcon {...skill} />
                </div>

                {/* Barra de Progresso no Rodapé */}
                {skill.progress != null && skill.progress > 0 && (
                  <div className="w-12 md:w-16 h-[3px] bg-muted/40 dark:bg-neutral-800 rounded-full overflow-hidden relative shadow-sm">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${skill.progress}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, delay: 0.1 + index * 0.03, ease: "easeOut" }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: skill.color }}
                    />
                  </div>
                )}
              </motion.div>
            )
          })}
        </div>

      </div>
    </section>
  )
}
