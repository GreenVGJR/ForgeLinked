"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const forgescript_1 = require("@tryforge/forgescript");
const index_js_1 = require("../../index.js");
exports.default = new forgescript_1.NativeFunction({
    name: '$playerPause',
    description: 'Pause a player',
    version: '1.0.0',
    brackets: false,
    unwrap: true,
    args: [
        {
            name: 'guildId',
            description: 'The guild id to pause the player for',
            type: forgescript_1.ArgType.Guild,
            required: false,
            rest: false,
        },
    ],
    output: forgescript_1.ArgType.Boolean,
    async execute(ctx, [guildId]) {
        try {
            const extension = ctx.client.getExtension(index_js_1.ForgeLinked, true);
            const linked = extension?.lavalink;
            if (!linked)
                return this.customError('ForgeLinked is not initialized');
            if (!guildId)
                guildId = ctx.guild;
            if (!guildId)
                return this.customError('Unable to find any guild. Ensure this command was ran inside of a guild and not DMs or a group chat');
            const player = linked.getPlayer(guildId.id);
            if (!player)
                return this.customError('Player not found');
            if (!(await extension.reconnectPlayerToActiveNode(player)))
                return this.customError('Lavalink node is not connected. Please wait for the node to reconnect.');
            if (player.paused && !player.playing)
                return this.success(true);
            const wasPaused = player.paused;
            try {
                await player.pause();
            }
            catch (err) {
                player.paused = wasPaused;
                throw err;
            }
            return this.success(true);
        }
        catch (err) {
            return this.customError(`Failed to pause player: ${err instanceof Error ? err.message : String(err)}`);
        }
    },
});
//# sourceMappingURL=playerPause.js.map