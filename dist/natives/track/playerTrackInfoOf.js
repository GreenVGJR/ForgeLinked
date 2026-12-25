"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const forgescript_1 = require("@tryforge/forgescript");
const index_js_1 = require("../../index.js");
const trackPlaylist_js_1 = require("../../managers/trackPlaylist.js");
const trackSummary_js_1 = require("../../managers/trackSummary.js");
exports.default = new forgescript_1.NativeFunction({
    name: '$playerTrackInfoOf',
    description: 'Get the info of a track',
    version: '1.0.0',
    brackets: true,
    unwrap: true,
    args: [
        {
            name: 'guildId',
            description: 'The guild id to get the track info for',
            type: forgescript_1.ArgType.Guild,
            required: true,
            rest: false,
        },
        {
            name: 'index',
            description: 'The index of the track to get the info for',
            type: forgescript_1.ArgType.Number,
            required: true,
            rest: false,
        },
    ],
    output: forgescript_1.ArgType.Json,
    execute(ctx, [guildId, index]) {
        const linked = ctx.client.getExtension(index_js_1.ForgeLinked, true)?.lavalink;
        if (!linked)
            return this.customError('ForgeLinked is not initialized');
        const player = linked.getPlayer(guildId.id);
        if (!player)
            return this.customError('Player not found');
        if (!Number.isInteger(index) || index < 0 || index >= player.queue.tracks.length)
            return this.customError(`Index out of bounds — queue has ${player.queue.tracks.length} track(s)`);
        const track = player.queue.tracks[index];
        const stamp = (0, trackPlaylist_js_1.getPlaylistInfo)(track);
        let playlist;
        if (stamp.isPlaylist) {
            const matches = player.queue.tracks.filter((t) => {
                const s = (0, trackPlaylist_js_1.getPlaylistInfo)(t);
                return (s.isPlaylist &&
                    s.playlistName === stamp.playlistName &&
                    s.playlistUrl === stamp.playlistUrl);
            });
            playlist = {
                isPlaylist: true,
                name: stamp.playlistName ?? '',
                uri: stamp.playlistUrl ?? '',
                duration: (0, trackPlaylist_js_1.getPlaylistDuration)(track) ??
                    String(matches.reduce((sum, t) => sum + (t.info.duration || 0), 0)),
                trackCount: (0, trackPlaylist_js_1.getPlaylistTrackCount)(track) ?? matches.length,
                tracks: matches.slice(0, 10).map((t) => (0, trackSummary_js_1.buildTrackSummary)(t)),
            };
        }
        else {
            playlist = {
                isPlaylist: false,
                name: '',
                uri: '',
                duration: '0:00',
                trackCount: 0,
                tracks: [],
            };
        }
        return this.successJSON({
            ...(0, trackSummary_js_1.buildTrackSummary)(track),
            playlist,
            index,
            queueLength: player.queue.tracks.length,
        });
    },
});
//# sourceMappingURL=playerTrackInfoOf.js.map