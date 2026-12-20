"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const forgescript_1 = require("@tryforge/forgescript");
const discord_js_1 = require("discord.js");
const index_js_1 = require("../../index.js");
exports.default = new forgescript_1.NativeFunction({
    name: '$playerMoveVC',
    description: 'Move the player to a different voice channel',
    version: '2.1.0',
    brackets: true,
    unwrap: true,
    args: [
        {
            name: 'guildId',
            description: 'The guild id to move the player for',
            type: forgescript_1.ArgType.Guild,
            required: true,
            rest: false,
        },
        {
            name: 'newVoiceChannelId',
            description: 'The ID of the voice channel to move to',
            type: forgescript_1.ArgType.Channel,
            required: true,
            rest: false,
        },
    ],
    output: forgescript_1.ArgType.Boolean,
    async execute(ctx, [guildId, newVoiceChannelId]) {
        try {
            const extension = ctx.client.getExtension(index_js_1.ForgeLinked, true);
            const linked = extension?.lavalink;
            if (!linked)
                return this.customError('ForgeLinked is not initialized');
            const player = linked.getPlayer(guildId.id);
            if (!player)
                return this.customError('Player not found');
            if (!(await extension.reconnectPlayerToActiveNode(player)))
                return this.customError('Lavalink node is not connected. Please wait for the node to reconnect.');
            if (newVoiceChannelId.type !== discord_js_1.ChannelType.GuildVoice &&
                newVoiceChannelId.type !== discord_js_1.ChannelType.GuildStageVoice) {
                return this.customError('The provided channel is not a voice channel');
            }
            if (player.voiceChannelId === newVoiceChannelId.id)
                return this.success(true);
            await player.changeVoiceState({ voiceChannelId: newVoiceChannelId.id });
            return this.success(true);
        }
        catch (err) {
            return this.customError(`Failed to move voice channel: ${err instanceof Error ? err.message : String(err)}`);
        }
    },
});
//# sourceMappingURL=playerMoveVC.js.map