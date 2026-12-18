interface MediaSourceGlobal {
  ManagedMediaSource?: typeof MediaSource;
  MediaSource?: typeof MediaSource;
  WebKitMediaSource?: typeof MediaSource;
  SourceBuffer?: typeof SourceBuffer;
  WebKitSourceBuffer?: typeof SourceBuffer;
}

const VIDEO_CODECS = ['avc1.42E01E,mp4a.40.2', 'av01.0.01M.08', 'vp09.00.50.08'];
const AUDIO_CODECS = ['mp4a.40.2', 'fLaC'];

export function isHlsSupported(): boolean {
  if (typeof self === 'undefined') {
    return false;
  }

  const g = self as unknown as MediaSourceGlobal;
  const mediaSource = g.ManagedMediaSource || g.MediaSource || g.WebKitMediaSource;
  if (!mediaSource || typeof mediaSource.isTypeSupported !== 'function') {
    return false;
  }

  const sourceBuffer = g.SourceBuffer || g.WebKitSourceBuffer;
  if (
    sourceBuffer &&
    (!sourceBuffer.prototype ||
      typeof sourceBuffer.prototype.appendBuffer !== 'function' ||
      typeof sourceBuffer.prototype.remove !== 'function')
  ) {
    return false;
  }

  return (
    VIDEO_CODECS.some(codecs => mediaSource.isTypeSupported(`video/mp4;codecs=${codecs}`)) ||
    AUDIO_CODECS.some(codec => mediaSource.isTypeSupported(`audio/mp4;codecs=${codec}`))
  );
}
