export interface SummaryTrackLike {
  info: {
    identifier?: string | null
    title?: string | null
    author?: string | null
    uri?: string | null
    duration?: number | null
    artworkUrl?: string | null
    sourceName?: string | null
    isStream?: boolean | null
    isSeekable?: boolean | null
  }
  requester?: unknown
}

export interface CoreTrackSummary {
  identifier: string
  title: string
  author: string
  uri: string
  duration: string
  artworkUrl: string | null
  sourceName: string
  isStream: boolean
  isSeekable: boolean
  requester: string | null
}

export interface PlaylistSummary {
  isPlaylist: boolean
  name: string
  uri: string
  duration: string
  trackCount: number
  tracks: CoreTrackSummary[]
}

// Mirrors the alias handling in PlayerRelatingManager.sourceName().
function normalizeSourceName(raw: unknown, uri: unknown): string {
  const source = String(raw ?? '')
    .toLowerCase()
    .replace(/[\s_-]+/g, '')
  if (source === 'yt') return 'youtube'
  if (source === 'ytmusic') return 'youtubemusic'
  if (source) return source

  const text = String(uri ?? '').toLowerCase()
  if (text.includes('music.youtube.com')) return 'youtubemusic'
  if (text.includes('youtube.com') || text.includes('youtu.be')) return 'youtube'
  if (text.includes('soundcloud.com')) return 'soundcloud'
  if (text.includes('spotify.com')) return 'spotify'
  if (text.includes('music.apple.com')) return 'applemusic'
  if (text.includes('deezer.com')) return 'deezer'
  return ''
}

function normalizeRequesterId(requester: unknown): string | null {
  if (typeof requester === 'string') return requester || null
  if (typeof requester === 'number') return String(requester)
  const id = (requester as { id?: unknown } | null)?.id
  if (typeof id === 'string') return id || null
  return typeof id === 'number' ? String(id) : null
}

export function buildTrackSummary(track: SummaryTrackLike): CoreTrackSummary {
  const info = track.info
  return {
    identifier: info.identifier ?? '',
    title: info.title ?? '',
    author: info.author ?? '',
    uri: info.uri ?? '',
    duration: info.isStream ? 'LIVE' : String(info.duration ?? 0),
    artworkUrl: info.artworkUrl ?? null,
    sourceName: normalizeSourceName(info.sourceName, info.uri),
    isStream: Boolean(info.isStream),
    isSeekable: Boolean(info.isSeekable),
    requester: normalizeRequesterId(track.requester),
  }
}
