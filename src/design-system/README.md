# Flexge Design System

Esta pasta é a fonte de verdade da interface Flexge em todo o projeto, incluindo
novos protótipos, clones e forks. As instruções de aplicação automática para
agentes estão em [`../../AGENTS.md`](../../AGENTS.md).

## Hierarquia das fontes

| Fonte | Responsabilidade |
| --- | --- |
| `palette.css` e `palettes.ts` | Paleta base e seus dados de documentação; manter os valores sincronizados. |
| `tokens.css` | Tokens semânticos, tipografia, espaçamento, raios, sombras, movimento e temas. |
| `index.tsx`, `styles.css` e `motion.css` | API pública, aparência, estados e comportamento dos componentes de produção. |
| `catalog.ts`, `*.stories.tsx` e exemplos | Documentação e demonstrações que devem acompanhar a API real. |
| `public/design-system/` | Assets compartilhados usados pelos componentes e pelo catálogo. |
| `registry/` e `public/r/` | Distribuição derivada. Atualizar pelas rotinas de registry, sem criar outra implementação. |

Consulte `/design-system` na aplicação e `npm run storybook` para explorar os
componentes. As referências Figma estão no catálogo. Ao encontrar divergência,
registre e reconcilie a decisão no núcleo e na documentação na mesma alteração.
CSS legado de features, screenshots e bundles exportados não substituem o núcleo.

## Construir uma tela

1. Identifique os componentes no catálogo e confira suas props em `index.tsx` e
   os exemplos nas stories. Não presuma APIs de outras bibliotecas.
2. Importe de `@/src/design-system` e componha a tela em `src/features/` ou `app/`.
3. Use tokens semânticos existentes nos estilos da composição. Mantenha regras
   de negócio na feature e estados/variantes reutilizáveis no núcleo.
4. Verifique a tela e seus estados no navegador, além dos comandos de validação.

Exemplo de composição com a API existente:

```tsx
"use client";

import { Button, Card, FormField, Input } from "@/src/design-system";

export function PrototypeForm() {
  return (
    <div className="ds-root">
      <Card header={<h1>Novo protótipo</h1>}>
        <form className="prototype-form" onSubmit={event => event.preventDefault()}>
          <FormField label="Nome" required>
            <Input name="name" placeholder="Nome do protótipo" />
          </FormField>
          <Button type="submit">Continuar</Button>
        </form>
      </Card>
    </div>
  );
}
```

```css
.prototype-form {
  display: grid;
  gap: var(--ds-space-4);
  color: var(--ds-foreground);
  font-family: var(--ds-font-sans);
}
```

`index.tsx` já importa os estilos dos componentes e de movimento; `styles.css`
importa os tokens e a paleta. A aplicação carrega os tokens em `app/globals.css`
e a fonte Inter local. Preserve essa cadeia de imports e os assets ao reutilizar
o projeto. Use `ds-root` nos novos contêineres de UI para a base tipográfica e
`data-theme="dark"` no contêiner quando houver tema escuro.

## Estender sem fragmentar

- Procure primeiro uma composição ou variante existente. CSS local pode definir
  grids, dimensões estruturais e responsividade; não deve redesenhar o núcleo.
- Se faltar uma variante reutilizável, adicione uma prop explícita em
  `index.tsx`, o estilo no núcleo e uma demonstração na story correspondente.
- Se faltar um token, defina seu propósito semântico e os valores nos temas
  aplicáveis em `tokens.css`. Evite tokens específicos de uma única tela.
- Para um novo componente compartilhado, atualize também `catalog.ts` e a
  apresentação no catálogo conforme os padrões de `DesignSystemView.tsx`.
- Inclua os estados relevantes: default, hover, focus, filled, disabled, invalid,
  loading, seleção e tema escuro. Verifique teclado, foco e nomes acessíveis.
- Atualize os testes de comportamento pertinentes. Se o componente for
  distribuído pelo registry, atualize `registry/registry.json`, execute
  `npm run registry:build` e `npm run registry:validate` e inclua os derivados.

Não copie componentes para uma feature nem adicione uma segunda biblioteca de
UI para resolver uma lacuna. Mudanças de identidade visual devem ser explícitas
e centralizadas no núcleo. Novos protótipos seguem o padrão sem pedido adicional.

## Clones, forks e colaboração

As regras vivem no Git, sem depender de configuração pessoal de um colaborador.
Inclua `AGENTS.md`, este guia e os arquivos de entrada de IA em cada clone/fork.
Esses arquivos precisam estar commitados e enviados ao GitHub para serem herdados.
Ferramentas que leem instruções do repositório recebem o mesmo ponto de partida;
nenhum arquivo garante obediência de toda IA. Revise o uso dos componentes no PR.

Ao iniciar uma tarefa, o colaborador deve preservar essas regras. Ao abrir um PR,
informe os componentes/tokens reutilizados e qualquer extensão do núcleo. O
workflow `.github/workflows/design-system.yml` valida testes, Storybook, build
Vercel e rotas; ele não substitui a revisão visual nem detecta toda divergência.
Configure esse check como obrigatório nas regras de proteção da branch do GitHub
se quiser impedir merges sem validação. Essa configuração é externa ao Git.

Forks evoluem separadamente. Traga atualizações do repositório de origem por merge
ou PR e devolva melhorias compartilhadas ao núcleo, mantendo componentes, tokens,
stories e documentação juntos. Clones do mesmo repositório recebem atualizações
por `git pull`. Não publique builds nem configure outro destino implicitamente;
siga `VERCEL.md`.

O projeto contém telas e estilos anteriores à adoção destas regras. Este ajuste
define o padrão de evolução; a migração completa do legado deve ser planejada
em alterações próprias e revisadas visualmente.

## Convenções

Use `TableRow divider={false}` when a following detail row belongs to the same
item. This removes only the row's bottom divider. See AttachedDetail light/dark
Table stories. Selected tabs use `--ds-primary-soft` on hover while retaining
the primary text and underline; see SelectedHover in the Tabs stories.

Use `GroupMarker` beside a group class name and `Avatar size="extra-tiny"` for
individual classes. `GroupMarker` accepts the group's existing calendar `color`
and an accessible `label`; it defaults to the primary semantic color. See the
GroupIdentity light/dark stories in `avatar.stories.tsx`. Class classification
and student photo selection belong to the feature.

- Use tokens semânticos (`--ds-*`) em vez de cores ou espaçamentos locais.
- Badges são sempre totalmente arredondados com `--ds-radius-full`.
- Campos devem cobrir os estados default, hover, focus, filled, disabled e invalid.
- Toda variante visual deve ser representada por uma prop explícita.
- Todo componente novo precisa de story para estados padrão, interação, disabled/error quando aplicável e tema escuro.
- Componentes específicos de calendário, estudantes ou recursos devem ficar fora do núcleo e compor estes primitivos.

## Comandos

For page tables, use `Table cellPadding="wide"` to match the Lesson Plans Library lateral spacing: space-6 in headers and cells, with body cells reducing to space-4 at viewport widths up to 1200px. See the WidePadding Table story. Use `cellPadding="inset"` for compact lists that retain the same outer padding while keeping default spacing between columns; see InsetPadding. The default table spacing is unchanged.

- `npm run storybook`: abrir a documentação local.
- `npm run build-storybook`: gerar a versão estática.
- `npm run test:design-system`: validar componentes e paleta.
- `npm run build:vercel`: validar o build oficial.
- `node --test tests/design-system-route.test.mjs tests/vercel-deployment.test.mjs`:
  validar rotas depois do build Vercel.

### Dialog workspaces

Tabs use a transparent selected background, primary blue text and icons, and a
primary blue bottom underline. Unselected labels retain their muted text color.
Selection stays distinct from the keyboard focus ring in light and dark themes.
See `tabs.stories.tsx`, including Dark and WithIconsDark. The existing AI Studio
result-view customization is preserved.
Use `headerContent` for tabs or other secondary controls below the dialog title and
description. In a workspace, this slot stays in the fixed header surface while
the body scrolls, and tabs meet the header's lower edge without a bottom inset
or a duplicate divider. Compose existing components in the slot; do not restyle the
dialog header from feature CSS. See `WorkspaceHeaderTabs` and its dark story.

Use `size="wide"` with `layout="workspace"` for dense selection workflows. The workspace uses up to 960px of height, leaving space-6 margins above and below on shorter viewports. The core keeps the header and footer visible and gives the body the remaining height. Features compose their own list and filters inside the body; do not override `.ds-dialog*` selectors.

Use `bodyPadding="none"` with `layout="workspace"` for layouts with integrated side panels or other content that reaches the body edges. The default preserves the existing padding. Each composed content region supplies its own spacing and scrolling; the dialog retains its focus trap, accessible title and fixed header/footer. See `WorkspaceSidePanel` and `WorkspaceSidePanelDark` in the extended stories.

### Accordion

Labeled outline toggles use a vertical chevron: down when closed and up when
expanded. See LabeledToggle and LabeledToggleDark.

Combine `toggleVariant="outline"` with `toggleLabel="Options"` to give the disclosure button a visible label beside its chevron. Its accessible name includes the section title and label; independent header actions remain separate. See LabeledToggle and LabeledToggleDark.
Use `toggleVariant="outline"` for an outlined chevron button at the right of the header. In this variant the title is a static heading; the outlined button controls expansion and keeps the same keyboard navigation and accessible title. Header actions remain independent. The default `ghost` variant keeps the full-header trigger. See OutlineToggle and OutlineToggleDark.
Use `Accordion` for expandable sections. Pass `items` with stable `value`, `title`, `content` and optional `disabled`, `actions` and `selected`. `value` and `onValueChange` control the open panels; `defaultValue` supports uncontrolled use. Enter/Space toggle panels; Arrow Up/Down, Home and End move between enabled triggers. Put header controls in `actions`, which renders independently above the full-width heading button, before the trailing chevron, or inside the content; never nest controls inside `title`. The entire header toggles expansion except the action controls. Use `selected` to highlight an item independently from its expanded state. See `accordion.stories.tsx` and `/design-system?component=accordion`.

Use `density="compact"` for narrow previews: it reduces gaps, header height and panel padding while retaining the same keyboard and focus behavior. The default `density="regular"` preserves the standard layout. Compact light and dark examples are in the Accordion stories.

### Stepper
Use `Stepper items={[{ value, label }]} value={currentStep}` below a task header to show ordered progress. It marks the current item with `aria-current="step"` and completed items with a checkmark and accessible status. Labels wrap on narrow screens and follow both themes. It is a read-only indicator; put Back and Continue buttons in the task footer. See `stepper.stories.tsx` and `/design-system?component=stepper`.

### Muted cards

Use `Card shadow={false}` for a flat bordered surface while retaining its normal
background. The default retains elevation. See WithoutShadow and WithoutShadowDark.

Use `Card bodyPadding="none"` for tables or media that reach the card edges. Header and footer spacing still follows `density`. See FlushTable and FlushTableDark in the Card stories.

Use `Card density="compact"` for dense lists, with space-2 vertical and space-3 horizontal padding. The default `regular` density retains existing spacing. Density works with both tones and themes; see the Compact Card stories.
Use `Card tone="muted"` for a subdued surface without a shadow. This is a visual treatment only; recovery controls remain enabled. Set actual disabled states on individual controls when appropriate. See the muted Card stories for light and dark themes.

### Dialog header visibility and dismissal
Use `hideHeader` for centered task states with a visible title in the body; the dialog keeps its accessible title and description. `dismissible={false}` disables the close control and prevents Escape/outside-click dismissal during a short blocking task. Restore dismissal after completion or failure.

Popover and menu controls in a Dialog footer inherit the same overlay layer as controls in its body. Use `side="top"` for footer popovers so their contents open above the actions. See `DialogFooterPopover` in the extended stories.

Select menus also inherit the enclosing Dialog layer, in both the body and footer, keeping options visible and interactive above the modal. No feature-level z-index override is needed. See `SelectInDialog` and `SelectInDialogDark` in the Fields stories.

### Compact fields
Use `FormField density="compact"` for secondary controls with a smaller, muted, regular-weight label. With `orientation="horizontal"`, the label takes its intrinsic width and sits space-2 from the control. Labels, required markers and error associations remain intact. See Compact and CompactDark in the Fields stories.

### Inline alerts
Use `Alert`, `AlertTitle` and `AlertDescription` for contextual messages beside the affected content, following the shadcn composition with Flexge tokens. Supply an optional decorative icon. The default `role="alert"` is for urgent messages; use `role="status"` for routine updates. `variant="destructive"` indicates an error. Alerts have no interactive, loading or disabled state. See `alert.stories.tsx` for default, iconless, destructive and dark examples.

Use `density="compact"` for alerts inside dense accordions: space-2 vertical padding and xs typography. Use `variant="warning"` for unavailable destinations (amber background) and `variant="info"` for routine notices (primary soft background). Both variants use semantic theme tokens; see the CompactWarning/CompactInfo light and dark stories.

### Panel dialogs
Use `size="large"` (960px) with `layout="panel"` for content-sized dialogs with a separated header and muted, scrollable body. The height follows content up to the viewport limit. Focus trapping, Escape, close controls and theme inheritance follow the default Dialog. See `PanelDialog` and `PanelDialogDark`.

Workspace dialog headers without a visible description keep equal vertical padding around the title. The close action aligns with the title line; see TitleOnlyWorkspaceDialog.

Select supports `renderOption({ value, label })` for composed labels such as dates with status badges. It renders both the selected value and menu options while native option text remains the accessible and form label. Keep rendered labels non-interactive. See SelectWithStatusBadges in Fields stories.
