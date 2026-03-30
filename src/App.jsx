import { AppStateProvider } from './AppState'
import Shell from './components/Shell'
import SupergroupConfig from './components/SupergroupConfig'
import ToastContainer from './components/Toast'
import Hud from './components/Hud'

export default function App() {
  return (
    <AppStateProvider>
      <Shell>
        <SupergroupConfig />
      </Shell>
      <ToastContainer />
      <Hud />
    </AppStateProvider>
  )
}
