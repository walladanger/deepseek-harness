/** Exposes Desktop Host bootstrap and locale reads to the Control Center's main document. */
import { contextBridge, ipcRenderer } from 'electron'
import { DESKTOP_IPC, SCHEME } from './ipc.ts'

if (process.isMainFrame && location.protocol === `${SCHEME}:` && location.hostname === 'app'
  && location.pathname === '/' && location.search === '?view=agent-control-center') {
  navigation.addEventListener('navigate', (event) => {
    if (new URL(event.destination.url).protocol === 'about:') event.preventDefault()
  })
  contextBridge.exposeInMainWorld('dshDesktopBoot', {
    ready: () => ipcRenderer.invoke(DESKTOP_IPC.boot) as Promise<unknown>,
    failed: (message: string) => ipcRenderer.invoke(DESKTOP_IPC.bootFailed, message) as Promise<void>,
  })
  contextBridge.exposeInMainWorld('__DSH_LOCALE__', {
    read: () => ipcRenderer.invoke(DESKTOP_IPC.localeBootstrap) as Promise<unknown>,
    onChange: (locale: string) => { ipcRenderer.send(DESKTOP_IPC.localeChanged, locale) },
  })
}
