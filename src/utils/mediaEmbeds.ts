export const OFFICIAL_SOCIAL_LINKS = [
  {
    id: 'youtube',
    label: 'يوتيوب',
    handle: '@madebytcween',
    href: 'https://youtube.com/@madebytcween?si=dCRrRL7qfJc1Mxuu',
  },
  {
    id: 'instagram',
    label: 'إنستغرام',
    handle: '@madebytcween',
    href: 'https://www.instagram.com/madebytcween?dmpr=M3N1enh4c2lpbnl3',
  },
  {
    id: 'snapchat',
    label: 'سناب شات',
    handle: 'tc_private',
    href: 'https://www.snapchat.com/add/tc_private?share_id=xDve-i7nsCA&locale=ar-AE',
  },
  {
    id: 'whatsapp',
    label: 'واتساب',
    handle: '+966 50 611 9377',
    href: 'https://wa.me/966506119377',
  },
  {
    id: 'maps',
    label: 'موقع المقر',
    handle: 'خرائط قوقل',
    href: 'https://maps.app.goo.gl/RTMm4HsqGw7rSAth9?g_st=ac',
  },
] as const;

const YOUTUBE_VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const INSTAGRAM_SHORTCODE_RE = /^[A-Za-z0-9_-]{5,30}$/;

function safeParseHttpsUrl(raw: string): URL | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function extractYouTubeVideoId(rawUrl: string): string | null {
  const url = safeParseHttpsUrl(rawUrl);
  if (!url) return null;

  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  let candidate = '';

  if (host === 'youtu.be') {
    candidate = url.pathname.split('/').filter(Boolean)[0] ?? '';
  } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
    if (url.pathname === '/watch') {
      candidate = url.searchParams.get('v') ?? '';
    } else if (
      url.pathname.startsWith('/embed/') ||
      url.pathname.startsWith('/shorts/') ||
      url.pathname.startsWith('/live/')
    ) {
      candidate = url.pathname.split('/').filter(Boolean)[1] ?? '';
    }
  } else {
    return null;
  }

  return YOUTUBE_VIDEO_ID_RE.test(candidate) ? candidate : null;
}

export function getSafeYouTubeEmbedUrl(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  const videoId = extractYouTubeVideoId(rawUrl);
  if (!videoId) return null;
  return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`;
}

export function getSafeYouTubeExternalUrl(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  const videoId = extractYouTubeVideoId(rawUrl);
  if (!videoId) return null;
  return `https://www.youtube.com/watch?v=${videoId}`;
}

export function extractInstagramPostInfo(
  rawUrl: string
): { kind: 'p' | 'reel' | 'tv'; shortcode: string } | null {
  const url = safeParseHttpsUrl(rawUrl);
  if (!url) return null;

  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  if (host !== 'instagram.com' && host !== 'instagr.am') return null;

  const parts = url.pathname.split('/').filter(Boolean);
  if (parts.length < 2) return null;

  const kindRaw = parts[0].toLowerCase();
  const shortcode = parts[1];
  if (kindRaw !== 'p' && kindRaw !== 'reel' && kindRaw !== 'tv') return null;
  if (!INSTAGRAM_SHORTCODE_RE.test(shortcode)) return null;

  return { kind: kindRaw, shortcode };
}

export function getSafeInstagramEmbedUrl(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  const info = extractInstagramPostInfo(rawUrl);
  if (!info) return null;
  return `https://www.instagram.com/${info.kind}/${info.shortcode}/embed/`;
}

export function getSafeInstagramExternalUrl(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  const info = extractInstagramPostInfo(rawUrl);
  if (!info) return null;
  return `https://www.instagram.com/${info.kind}/${info.shortcode}/`;
}
