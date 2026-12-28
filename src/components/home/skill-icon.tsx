import Image from 'next/image'
import { Code2 } from 'lucide-react'
import type { HomeSkill } from './skills'
import styles from './home-experience.module.css'

export function SkillIcon({ name, icon_type, icon_value, color }: HomeSkill) {
  if (!icon_value) return <Code2 className={styles.stackIcon} color={color} aria-hidden="true" />

  // Load SVGs as images, keeping CMS markup out of the document.
  const src = icon_type === 'embed'
    ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(icon_value)}`
    : icon_value

  const monochrome = ['MCP', 'GitHub', 'Cursor'].includes(name)
  return <Image src={src} alt="" unoptimized width={52} height={52} className={styles.stackIcon} data-monochrome={monochrome || undefined} />
}
