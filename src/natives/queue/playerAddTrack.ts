import { ArgType, NativeFunction } from '@tryforge/forgescript'
import { SearchPlatform } from 'lavalink-client'

import { ForgeLinked } from '../../index.js'
import { getPlaylistInfo, stampPlaylistTracks } from '../../managers/trackPlaylist.js'
import { type PlaylistSummary, buildTrackSummary } from '../../managers/trackSummary.js'

export default new NativeFunction({
  name: '$playerAddTrack',
  description: 'Add a track to a player',
  version: '1.0.0',
  brackets: true,
  unwrap: true,
  args: [
    {
      name: 'guildId',
      description: 'The guild id to add the track to',
      type: ArgType.Guild,
      required: true,
      rest: false,
    },
    {
      name: 'query',
      description: 'The query to search for',
      type: ArgType.String,
      required: true,
      rest: false,
    },
    {
      name: 'source',
      description: 'The source to use',
      type: ArgType.String,
      required: false,
      rest: false,
    },
  ],
  output: ArgType.Json,
  async execute(ctx, [guildId, query, source]) {
    try {
      const extension = ctx.client.getExtension(ForgeLinked, true)
      if (!extension) return this.customError('ForgeLinked extension not found')

      const lavalink = extension.lavalink
      const player = lavalink.getPlayer(guildId.id)

      if (!player) return this.customError('Player not found for this guild.')
      if (!(await extension.reconnectPlayerToActiveNode(player)))
        return this.customError(
          'Lavalink node is not connected. Please wait for the node to reconnect.',
        )

      if (!player.connected) {
        try {
          await player.connect()
        } catch (connErr) {
          return this.customError(
            `Failed to connect to voice: ${connErr instanceof Error ? connErr.message : 'Unknown error'}`,
          )
        }
      }

      let result: any
      try {
        result = await player.search({ query, source: source as SearchPlatform }, ctx.member)
      } catch (err) {
        return this.customError(
          `Search failed: ${err instanceof Error ? err.message : String(err)}`,
        )
      }

      if (!result) return this.customError('No results found for the provided query.')

      if (result.loadType === 'error') {
        const exception = (result as any).exception
        return this.customError(
          `Search failed: ${exception?.message ?? 'The Lavalink node returned an error.'}`,
        )
      }

      if (!result.tracks.length || result.loadType === 'empty') {
        return this.customError('No results found for the provided query.')
      }

      const startIndex = player.queue.tracks.length
      let playlist: PlaylistSummary

      if (result.loadType === 'playlist') {
        const playlistDurationMs = result.tracks.reduce(
          (sum: number, t: any) => sum + (t.info.duration || 0),
          0,
        )
        stampPlaylistTracks(result.tracks, result.playlist, {
          durationMs: playlistDurationMs,
          trackCount: result.tracks.length,
        })
        await player.queue.add(result.tracks)
        const stamp = getPlaylistInfo(result.tracks[0])
        playlist = {
          isPlaylist: true,
          name: stamp.playlistName ?? '',
          uri: stamp.playlistUrl ?? '',
          duration: String(playlistDurationMs),
          trackCount: result.tracks.length,
          tracks: result.tracks.map((t: any) => buildTrackSummary(t)),
        }
      } else {
        stampPlaylistTracks(result.tracks.slice(0, 1), null)
        await player.queue.add(result.tracks[0])
        playlist = {
          isPlaylist: false,
          name: '',
          uri: '',
          duration: '0:00',
          trackCount: 0,
          tracks: [],
        }
      }

      const queueLength = player.queue.tracks.length

      if (!player.playing && !player.paused) {
        try {
          await player.play()
        } catch (playErr) {
          return this.customError(
            `Failed to start playback: ${playErr instanceof Error ? playErr.message : String(playErr)}`,
          )
        }
      }

      return this.successJSON({
        ...buildTrackSummary(result.tracks[0]),
        playlist,
        type: result.loadType === 'playlist' ? 'playlist' : 'track',
        startIndex,
        queueLength,
      })
    } catch (error: any) {
      return this.customError(`Internal Error: ${error.message ?? 'Unknown'}`)
    }
  },
})
