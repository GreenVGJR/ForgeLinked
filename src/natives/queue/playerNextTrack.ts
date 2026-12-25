import { ArgType, NativeFunction } from '@tryforge/forgescript'

import { ForgeLinked } from '../../index.js'
import { getPlaylistInfo } from '../../managers/trackPlaylist.js'

export default new NativeFunction({
  name: '$playerNextTrack',
  description: 'Get the next upcoming track in the queue',
  deprecated: true,
  version: '2.1.0',
  brackets: false,
  unwrap: true,
  args: [
    {
      name: 'guildId',
      description: 'The guild id to get the next track for',
      type: ArgType.Guild,
      required: false,
      rest: false,
    },
  ],
  output: ArgType.Json,
  execute(ctx, [guildId]) {
    const linked = ctx.client.getExtension(ForgeLinked, true)?.lavalink
    if (!linked) return this.customError('ForgeLinked is not initialized')
    if (!guildId) guildId = ctx.guild
    if (!guildId)
      return this.customError(
        'Unable to find any guild. Ensure this command was ran inside of a guild and not DMs or a group chat',
      )
    const player = linked.getPlayer(guildId.id)
    if (!player) return this.customError('Player not found')
    const next = player.queue.tracks[0]
    if (!next) return this.successJSON(null)
    return this.successJSON({ ...next.info, ...getPlaylistInfo(next) })
  },
})
