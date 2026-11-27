import type { HeroBrandMarkOwnerProps } from '@deepseek-ai/dsh-client-ui-conversation/client'
import type { SidebarBrandMarkOwnerProps } from '@deepseek-ai/dsh-client-ui-sidebar/client'
import mark from './assets/mark.svg'
import name from './assets/name.svg'
import css from './Brand.module.css'

/**
 * Render the product mark at the size requested by the sidebar.
 * @param props - Host-supplied mark presentation.
 * @returns the Zhiping mark.
 */
export function ZhipingBrandMark({ size }: SidebarBrandMarkOwnerProps) {
  return <img className={css.mark} src={mark} width={size} height={size} alt="" draggable={false} />
}

/**
 * Render the product name. The artwork owns its light and dark ink.
 * @returns the name image.
 */
export function ZhipingBrandName() {
  return <img className={css.name} src={name} alt="" draggable={false} />
}

/**
 * Render the blank-home mark. The host class keeps the surrounding geometry.
 * @param props - Host-supplied mark presentation.
 * @returns the hero mark.
 */
export function ZhipingHeroMark({ size, className }: HeroBrandMarkOwnerProps) {
  const classes = className === undefined ? css.mark : `${css.mark} ${className}`
  return <img className={classes} src={mark} width={size} height={size} alt="" draggable={false} />
}
