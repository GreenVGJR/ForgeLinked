import { Interpreter } from '@tryforge/forgescript'
import { Guild } from 'discord.js'

import { ForgeLinked } from '..'
import { ForgeLinkedEventHandler } from '../structures/ForgeLinkedEventManager'

export default new ForgeLinkedEventHandler({
  name: 'linkedLyricsLine',
  version: '2.0.0',
  description: 'Triggered when a new lyrics line is received',
  listener(player, track, payload) {
    const commands = this.getExtension(ForgeLinked, true).commands.get('linkedLyricsLine')
    const guild = this.guilds.cache.get(player.guildId) as Guild
    const channel = player.textChannelId ? this.channels.cache.get(player.textChannelId) : undefined

    for (const command of commands) {
      Interpreter.run({
        obj: channel ?? guild,
        client: this,
        command,
        data: command.compiled.code,
        extras: { player, track, payload },
      })
    }
  },
})
