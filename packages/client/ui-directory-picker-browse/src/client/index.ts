/**
 * Browser half of the browse directory-picker backend: fills ui-workspace's
 * three directory-flow holes with the in-app Select Workspace Directory dialog
 * (figma `Harness` 813-23126 family), driving the node half's
 * `directoryPicker/list`/`directoryPicker/createDirectory` primitives.
 * Mounting this package therefore composes both sides of the browse
 * interaction with one cordis.yml row; no client code branches on a
 * capability kind. The dialog's copy is locale-registered here — the flow
 * package owns its own strings.
 */
import type { Context as ClientContext } from '@deepseek-ai/cordis'
// Type-only: pulls the SlotMap merge declaring the directory-flow holes.
import type {} from '@deepseek-ai/dsh-client-ui-workspace/client'
// Type-only: pulls the SlotRegistry service merge (ctx.slots).
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type { BrowseFlowInjected } from './flow.ts'
import { BrowseDirectoryFlow } from './flow.ts'

/** Locale namespace owning the browser dialog's copy. */
const LOCALE_NS = 'directory-browser'

/** Required services (cordis fiber inject): the slot registry, workspace UI service, and locale. */
export const inject = ['slots', 'uiWorkspace', 'locale']

/**
 * Client plugin body: register the dialog's dictionaries and the browse flow
 * into all three directory-flow holes through `slots.inject()` because the
 * ui-workspace declarations may activate later or be replaced.
 * @param ctx - client root context.
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => {
    // The dictionaries land as a unit: if the second registration hits a
    // rival owner of the namespace, the first rolls back before the throw —
    // a failed activation must not squat the namespace's other locale.
    const disposers: (() => void)[] = []
    const dictionaries: [locale: string, dict: Record<string, string>][] = [
      ['zh', {
        'browser.title': '选择工作区目录',
        'browser.description': '浏览并选择要用作工作区的文件夹。此处的会话会将它用作工作目录；浏览不会修改文件。',
        'browser.home': '主目录',
        'browser.newFolder': '新建文件夹',
        'browser.folderName': '文件夹名称',
        'browser.createIn': '在"{name}"中新建文件夹',
        'browser.untitledFolder': '未命名文件夹',
        'browser.create': '创建',
        'browser.cancel': '取消',
        'browser.open': '打开',
        'browser.editPath': '编辑路径',
        'browser.loading': '加载中…',
        'browser.truncated': '文件夹过多，仅显示开头部分。',
        'browser.showHidden': '显示隐藏文件',
        'browser.listFailed': '无法加载此文件夹。请检查文件夹路径和 Host 连接，然后重试。',
        'browser.retry': '重试',
        'browser.technicalDetails': '技术详情',
      }],
      ['en', {
        'browser.title': 'Select Workspace Directory',
        'browser.description': 'Choose a folder to use as a workspace. Sessions here use it as their working directory; browsing does not change its files.',
        'browser.home': 'Home',
        'browser.newFolder': 'New folder',
        'browser.folderName': 'Folder name',
        'browser.createIn': 'New folder in "{name}"',
        'browser.untitledFolder': 'Untitled folder',
        'browser.create': 'Create',
        'browser.cancel': 'Cancel',
        'browser.open': 'Open',
        'browser.editPath': 'Edit path',
        'browser.loading': 'Loading…',
        'browser.truncated': 'Too many folders to list; only the beginning is shown.',
        'browser.showHidden': 'Show hidden files',
        'browser.listFailed': 'Couldn’t load this folder. Check the folder path and Host connection, then retry.',
        'browser.retry': 'Retry',
        'browser.technicalDetails': 'Technical details',
      }],
      ['ja', {
        'browser.title': 'ワークスペースディレクトリを選択',
        'browser.description': 'ワークスペースとして使うフォルダを選択してください。ここでのセッションはこのフォルダを作業ディレクトリとして使います。閲覧によってファイルが変更されることはありません。',
        'browser.home': 'ホーム',
        'browser.newFolder': '新しいフォルダ',
        'browser.folderName': 'フォルダ名',
        'browser.createIn': '「{name}」内に新しいフォルダ',
        'browser.untitledFolder': '名称未設定フォルダ',
        'browser.create': '作成',
        'browser.cancel': 'キャンセル',
        'browser.open': '開く',
        'browser.editPath': 'パスを編集',
        'browser.loading': '読み込み中…',
        'browser.truncated': 'フォルダが多すぎて一覧表示できません。先頭のみ表示しています。',
        'browser.showHidden': '隠しファイルを表示',
        'browser.listFailed': 'このフォルダを読み込めませんでした。パスと Host の接続を確認して、再試行してください。',
        'browser.retry': '再試行',
        'browser.technicalDetails': '技術的な詳細',
      }],
      ['es', {
        'browser.title': 'Seleccionar carpeta de trabajo',
        'browser.description': 'Elige una carpeta para usarla como espacio de trabajo. Las sesiones la usan como directorio de trabajo; navegar no modifica sus archivos.',
        'browser.home': 'Inicio',
        'browser.newFolder': 'Nueva carpeta',
        'browser.folderName': 'Nombre de la carpeta',
        'browser.createIn': 'Nueva carpeta en "{name}"',
        'browser.untitledFolder': 'Carpeta sin título',
        'browser.create': 'Crear',
        'browser.cancel': 'Cancelar',
        'browser.open': 'Abrir',
        'browser.editPath': 'Editar ruta',
        'browser.loading': 'Cargando…',
        'browser.truncated': 'Hay demasiadas carpetas; solo se muestra el principio.',
        'browser.showHidden': 'Mostrar archivos ocultos',
        'browser.listFailed': 'No se pudo cargar esta carpeta. Comprueba la ruta y la conexión con Host e inténtalo de nuevo.',
        'browser.retry': 'Reintentar',
        'browser.technicalDetails': 'Detalles técnicos',
      }],
      ['fr', {
        'browser.title': 'Choisir le dossier de travail',
        'browser.description': 'Choisissez un dossier à utiliser comme espace de travail. Les sessions l’utilisent comme dossier de travail ; la navigation ne modifie pas ses fichiers.',
        'browser.home': 'Dossier personnel',
        'browser.newFolder': 'Nouveau dossier',
        'browser.folderName': 'Nom du dossier',
        'browser.createIn': 'Nouveau dossier dans « {name} »',
        'browser.untitledFolder': 'Dossier sans titre',
        'browser.create': 'Créer',
        'browser.cancel': 'Annuler',
        'browser.open': 'Ouvrir',
        'browser.editPath': 'Modifier le chemin',
        'browser.loading': 'Chargement…',
        'browser.truncated': 'Trop de dossiers à afficher ; seul le début est affiché.',
        'browser.showHidden': 'Afficher les fichiers cachés',
        'browser.listFailed': 'Impossible de charger ce dossier. Vérifiez le chemin et la connexion à Host, puis réessayez.',
        'browser.retry': 'Réessayer',
        'browser.technicalDetails': 'Détails techniques',
      }],
      ['de', {
        'browser.title': 'Arbeitsverzeichnis auswählen',
        'browser.description': 'Wähle einen Ordner als Arbeitsbereich aus. Sitzungen hier verwenden ihn als Arbeitsverzeichnis; das Durchsuchen ändert keine Dateien.',
        'browser.home': 'Persönlicher Ordner',
        'browser.newFolder': 'Neuer Ordner',
        'browser.folderName': 'Ordnername',
        'browser.createIn': 'Neuer Ordner in „{name}“',
        'browser.untitledFolder': 'Unbenannter Ordner',
        'browser.create': 'Erstellen',
        'browser.cancel': 'Abbrechen',
        'browser.open': 'Öffnen',
        'browser.editPath': 'Pfad bearbeiten',
        'browser.loading': 'Laden…',
        'browser.truncated': 'Zu viele Ordner; nur der Anfang wird angezeigt.',
        'browser.showHidden': 'Versteckte Dateien anzeigen',
        'browser.listFailed': 'Dieser Ordner konnte nicht geladen werden. Prüfe den Pfad und die Host-Verbindung und versuche es erneut.',
        'browser.retry': 'Erneut versuchen',
        'browser.technicalDetails': 'Technische Details',
      }],
      ['ru', {
        'browser.title': 'Выбрать рабочую папку',
        'browser.description': 'Выберите папку для рабочего пространства. Сеансы используют её как рабочую папку; просмотр не изменяет файлы.',
        'browser.home': 'Домашняя папка',
        'browser.newFolder': 'Новая папка',
        'browser.folderName': 'Имя папки',
        'browser.createIn': 'Новая папка в «{name}»',
        'browser.untitledFolder': 'Папка без названия',
        'browser.create': 'Создать',
        'browser.cancel': 'Отмена',
        'browser.open': 'Открыть',
        'browser.editPath': 'Изменить путь',
        'browser.loading': 'Загрузка…',
        'browser.truncated': 'Папок слишком много; показана только начальная часть списка.',
        'browser.showHidden': 'Показать скрытые файлы',
        'browser.listFailed': 'Не удалось загрузить эту папку. Проверьте путь и подключение Host, затем повторите попытку.',
        'browser.retry': 'Повторить',
        'browser.technicalDetails': 'Технические сведения',
      }],
      ['pt', {
        'browser.title': 'Selecionar pasta de trabalho',
        'browser.description': 'Escolha uma pasta para usar como espaço de trabalho. As sessões a usam como diretório de trabalho; navegar não altera os arquivos.',
        'browser.home': 'Pasta pessoal',
        'browser.newFolder': 'Nova pasta',
        'browser.folderName': 'Nome da pasta',
        'browser.createIn': 'Nova pasta em "{name}"',
        'browser.untitledFolder': 'Pasta sem nome',
        'browser.create': 'Criar',
        'browser.cancel': 'Cancelar',
        'browser.open': 'Abrir',
        'browser.editPath': 'Editar caminho',
        'browser.loading': 'Carregando…',
        'browser.truncated': 'Há pastas demais; apenas o início é exibido.',
        'browser.showHidden': 'Mostrar arquivos ocultos',
        'browser.listFailed': 'Não foi possível carregar esta pasta. Verifique o caminho e a conexão com Host e tente novamente.',
        'browser.retry': 'Tentar novamente',
        'browser.technicalDetails': 'Detalhes técnicos',
      }],
    ]
    try {
      for (const [locale, dict] of dictionaries) disposers.push(ctx.locale.register(LOCALE_NS, locale, dict))
    } catch (error) {
      for (const dispose of disposers.reverse()) dispose()
      throw error
    }
    return () => { for (const dispose of disposers) dispose() }
  }, 'directory-picker-browse: dialog dictionaries')

  const injected = (): BrowseFlowInjected => ({
    listDirectory: (path, signal) => ctx.uiWorkspace.listDirectory(path, signal),
    createDirectory: (path, name) => ctx.uiWorkspace.createDirectory(path, name),
    t: ctx.locale.bind(LOCALE_NS),
  })
  // Every declaration lifetime must be live before the set installs; the
  // generator makes the three registrations one transactional effect. The
  // nesting order is arbitrary; no hole has precedence.
  ctx.slots.inject('conversation.hero.workspace.directoryFlow', () =>
    ctx.slots.inject('sidebar.workspaces.directoryFlow', () =>
      ctx.slots.inject('workspace.picker.directoryFlow', function* () {
        yield ctx.slots.register({
          name: 'conversation.hero.workspace.directoryFlow', inject: injected,
        }, BrowseDirectoryFlow)
        yield ctx.slots.register({
          name: 'sidebar.workspaces.directoryFlow', inject: injected,
        }, BrowseDirectoryFlow)
        yield ctx.slots.register({
          name: 'workspace.picker.directoryFlow', inject: injected,
        }, BrowseDirectoryFlow)
      })))
}
