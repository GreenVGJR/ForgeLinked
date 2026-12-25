"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildTrackSummary = buildTrackSummary;
// Mirrors the alias handling in PlayerRelatingManager.sourceName().
function normalizeSourceName(raw, uri) {
    const source = String(raw ?? '')
        .toLowerCase()
        .replace(/[\s_-]+/g, '');
    if (source === 'yt')
        return 'youtube';
    if (source === 'ytmusic')
        return 'youtubemusic';
    if (source)
        return source;
    const text = String(uri ?? '').toLowerCase();
    if (text.includes('music.youtube.com'))
        return 'youtubemusic';
    if (text.includes('youtube.com') || text.includes('youtu.be'))
        return 'youtube';
    if (text.includes('soundcloud.com'))
        return 'soundcloud';
    if (text.includes('spotify.com'))
        return 'spotify';
    if (text.includes('music.apple.com'))
        return 'applemusic';
    if (text.includes('deezer.com'))
        return 'deezer';
    return '';
}
function normalizeRequesterId(requester) {
    if (typeof requester === 'string')
        return requester || null;
    if (typeof requester === 'number')
        return String(requester);
    const id = requester?.id;
    if (typeof id === 'string')
        return id || null;
    return typeof id === 'number' ? String(id) : null;
}
function buildTrackSummary(track) {
    const info = track.info;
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
    };
}
//# sourceMappingURL=trackSummary.js.map