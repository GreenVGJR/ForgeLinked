"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const forgescript_1 = require("@tryforge/forgescript");
const index_js_1 = require("../../index.js");
exports.default = new forgescript_1.NativeFunction({
    name: '$playerToggleVaporwave',
    description: 'Enables / Disables a Vaporwave-like filter Effect. Disables/Overrides both: custom and nightcore Filter',
    version: '2.1.0',
    brackets: false,
    unwrap: true,
    args: [
        {
            name: 'guildId',
            description: 'The guild id to toggle vaporwave for',
            type: forgescript_1.ArgType.Guild,
            required: false,
            rest: false,
        },
        {
            name: 'speed',
            description: 'The speed for the vaporwave effect',
            type: forgescript_1.ArgType.Number,
            required: false,
            rest: false,
        },
        {
            name: 'pitch',
            description: 'The pitch for the vaporwave effect',
            type: forgescript_1.ArgType.Number,
            required: false,
            rest: false,
        },
        {
            name: 'rate',
            description: 'The rate for the vaporwave effect',
            type: forgescript_1.ArgType.Number,
            required: false,
            rest: false,
        },
    ],
    output: forgescript_1.ArgType.Json,
    async execute(ctx, [guildId, speed, pitch, rate]) {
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
            await player.filterManager.toggleVaporwave(speed ?? undefined, pitch ?? undefined, rate ?? undefined);
            return this.successJSON({
                success: true,
                active: player.filterManager.filters.vaporwave,
                filters: player.filterManager.filters,
                data: player.filterManager.data,
            });
        }
        catch (err) {
            return this.customError(`Failed to toggle vaporwave: ${err instanceof Error ? err.message : String(err)}`);
        }
    },
});
//# sourceMappingURL=playerToggleVaporwave.js.map