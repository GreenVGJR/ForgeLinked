import { ArgType, NativeFunction } from '@tryforge/forgescript'

import { ForgeLinked } from '../../index.js'
import {
  getPlaylistDuration,
  getPlaylistInfo,
  getPlaylistTrackCount,
} from '../../managers/trackPlaylist.js'
import { type PlaylistSummary, buildTrackSummary } from '../../managers/trackSummary.js'

export default new NativeFunction({
  name: '$playerTrackInfoOf',
  description: 'Get the info of a track',
  version: '1.0.0',
  brackets: true,
  unwrap: true,
  args: [
    {
      name: 'guildId',
      description: 'The guild id to get the track info for',
      type: ArgType.Guild,
      required: true,
      rest: false,
    },
    {
      name: 'index',
      description: 'The index of the track to get the info for',
      type: ArgType.Number,
      required: true,
      rest: false,
    },
  ],
  output: ArgType.Json,
  execute(ctx, [guildId, index]) {
    const linked = ctx.client.getExtension(ForgeLinked, true)?.lavalink
    if (!linked) return this.customError('ForgeLinked is not initialized')
    const player = linked.getPlayer(guildId.id)
    if (!player) return this.customError('Player not found')
    if (!Number.isInteger(index) || index < 0 || index >= player.queue.tracks.length)
      return this.customError(
        `Index out of bounds — queue has ${player.queue.tracks.length} track(s)`,
      )
    const track = player.queue.tracks[index]
    const stamp = getPlaylistInfo(track)

    let playlist: PlaylistSummary
    if (stamp.isPlaylist) {
      const matches = player.queue.tracks.filter((t) => {
        const s = getPlaylistInfo(t)
        return (
          s.isPlaylist &&
          s.playlistName === stamp.playlistName &&
          s.playlistUrl === stamp.playlistUrl
        )
      })
      playlist = {
        isPlaylist: true,
        name: stamp.playlistName ?? '',
        uri: stamp.playlistUrl ?? '',
        duration:
          getPlaylistDuration(track) ??
          String(matches.reduce((sum, t) => sum + (t.info.duration || 0), 0)),
        trackCount: getPlaylistTrackCount(track) ?? matches.length,
        tracks: matches.slice(0, 10).map((t) => buildTrackSummary(t)),
      }
    } else {
      playlist = {
        isPlaylist: false,
        name: '',
        uri: '',
        duration: '0:00',
        trackCount: 0,
        tracks: [],
      }
    }

    return this.successJSON({
      ...buildTrackSummary(track),
      playlist,
      index,
      queueLength: player.queue.tracks.length,
    })
  },
})
