// url=<Components>?node-id=218-16966  (ключ файла — docs/private/LINKS.md, в git не пишем)
// source=packages/vue/src/DsButton.vue
// component=DsButton
// Code Connect (Vue, без парсера): отправляется в Figma через MCP send_code_connect_mappings.
// Не переносится в код: Focus ring, Show hit area, Safe margin, State (Hover / Pressed — состояние браузера).
import figma from 'figma'
const instance = figma.selectedInstance

const label = instance.getString('Label')
const type = instance.getEnum('Type', {
  'Primary': 'primary',
  'Secondary': 'secondary',
  'Tertiary': 'tertiary',
  'Tertiary outline': 'tertiary-outline',
  'Text': 'text',
  'Inverted': 'inverted',
})
const tone = instance.getEnum('Tone', { 'Default': 'default', 'Danger': 'danger' })
const size = instance.getEnum('Size', { 'XS': 'xs', 'S': 's', 'M': 'm', 'L': 'l', 'XL': 'xl' })
const disabled = instance.getEnum('State', { 'Default': false, 'Hover': false, 'Pressed': false, 'Disabled': true })
const loading = instance.getBoolean('Loading')
const hasBadge = instance.getBoolean('Badge')
const badgeText = hasBadge ? instance.findText('label', { traverseInstances: true, path: ['badge'] }) : null
const badge = badgeText && badgeText.type === 'TEXT' ? badgeText.textContent : ''

const left = instance.getBoolean('Icon left') ? instance.getInstanceSwap('Icon left · swap') : null
const right = instance.getBoolean('Icon right') ? instance.getInstanceSwap('Icon right · swap') : null
let leftCode
let rightCode
if (left && left.type === 'INSTANCE') leftCode = left.executeTemplate().example
if (right && right.type === 'INSTANCE') rightCode = right.executeTemplate().example

export default {
  example: figma.html`<DsButton type="${type}"${tone === 'danger' ? ' tone="danger"' : ''}${size !== 'm' ? figma.html` size="${size}"` : ''} label="${label}"${badge ? figma.html` badge="${badge}"` : ''}${loading ? ' loading' : ''}${disabled ? ' disabled' : ''}>${leftCode ? figma.html`
  <template #iconLeft>${leftCode}</template>` : ''}${rightCode ? figma.html`
  <template #iconRight>${rightCode}</template>` : ''}
</DsButton>`,
  imports: ['import { DsButton } from "@emcd/design-tokens/packages/vue/src"'],
  id: 'ds-button',
  metadata: { nestable: true },
}
