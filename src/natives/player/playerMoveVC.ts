import { ArgType, NativeFunction } from '@tryforge/forgescript'
import { ChannelType } from 'discord.js'

import { ForgeLinked } from '../../index.js'

export default new NativeFunction({
  name: '$playerMoveVC',
  description: 'Move the player to a different voice channel',
  version: '2.1.0',
  brackets: true,
  unwrap: true,
  args: [
    {
      name: 'guildId',
      description: 'The guild id to move the player for',
      type: ArgType.Guild,
      required: true,
      rest: false,
    },
    {
      name: 'newVoiceChannelId',
      description: 'The ID of the voice channel to move to',
      type: ArgType.Channel,
      required: true,
      rest: false,
    },
  ],
  output: ArgType.Boolean,
  async execute(ctx, [guildId, newVoiceChannelId]) {
    try {
      const extension = ctx.client.getExtension(ForgeLinked, true)
      const linked = extension?.lavalink
      if (!linked) return this.customError('ForgeLinked is not initialized')
      const player = linked.getPlayer(guildId.id)
      if (!player) return this.customError('Player not found')
      if (!(await extension.reconnectPlayerToActiveNode(player)))
        return this.customError(
          'Lavalink node is not connected. Please wait for the node to reconnect.',
        )
      if (
        newVoiceChannelId.type !== ChannelType.GuildVoice &&
        newVoiceChannelId.type !== ChannelType.GuildStageVoice
      ) {
        return this.customError('The provided channel is not a voice channel')
      }
      if (player.voiceChannelId === newVoiceChannelId.id) return this.success(true)
      await player.changeVoiceState({ voiceChannelId: newVoiceChannelId.id })
      return this.success(true)
    } catch (err) {
      return this.customError(
        `Failed to move voice channel: ${err instanceof Error ? err.message : String(err)}`,
      )
    }
  },
})
