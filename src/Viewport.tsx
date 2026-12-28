import { lazy, Suspense, Component, type ReactNode } from 'react'
import { webgl, type View } from './depth'
import { Bouquet, Editor } from './Canvas'
import { Envelope } from './Stationery'
import { notify, type Design } from './model'
import type { Frame } from './world'
import { Thumb } from './Botany'
import { Paper, Finish } from './Wrap'
import './three.css'
const Scene = lazy(() => import('./Stage'))
export type Props = Frame & {
  inert?: boolean
  editing?: boolean
  onView?: (v: View, live?: boolean) => void
}
class Safety extends Component<{ children: ReactNode; backup: ReactNode }, { lost: boolean }> {
  state = { lost: false }
  static getDerivedStateFromError() {
    return { lost: true }
  }
  render() {
    return this.state.lost ? this.props.backup : this.props.children
  }
}
export function Viewport(props: Props) {
  const { mode, d, focus } = props
  const fallback =
    mode === 'studio' ? (
      <div className="flatSample">
        {focus === 'flower' ? (
          <Thumb k={d.items[0].k} c={d.items[0].petal} />
        ) : focus === 'seal' || focus === 'envelope' ? (
          <Envelope d={d} />
        ) : (
          <svg viewBox={focus === 'vessel' ? '0 100 480 470' : '90 330 300 270'}>
            {focus === 'vessel' ? (
              <>
                <Paper w={d.w} back />
                <Paper w={d.w} />
              </>
            ) : (
              <Finish w={d.w} />
            )}
          </svg>
        )}
        <p>WebGL is unavailable. Showing the illustrated view.</p>
      </div>
    ) : mode === 'envelope' ? (
      <Envelope d={d} />
    ) : props.editing ? (
      <Editor wrapped={mode === 'bouquet'} />
    ) : (
      <Bouquet d={d} play={props.play} />
    )
  if (!webgl) return fallback
  return (
    <Safety backup={fallback}>
      <Suspense
        fallback={
          <div className="preparing" role="status">
            Preparing your arrangement…
          </div>
        }
      >
        <Scene {...props} />
      </Suspense>
    </Safety>
  )
}
export async function saveModel(d: Design) {
  if (!d.items.length) {
    notify('Pick a flower before exporting your 3D bouquet.')
    return
  }
  try {
    notify('Preparing your 3D model…')
    await (await import('./Stage')).modelFile(d)
    notify('3D model downloaded')
  } catch (e) {
    console.error(e)
    notify('Unable to export the model. Try a smaller bouquet.')
  }
}
