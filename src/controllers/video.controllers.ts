import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs/promises';
import path from 'node:path';

const execFileAsync = promisify(execFile);
const BASE_PROCESSED_DIR = path.resolve("videos/processed");
export type Resolution = 240 | 360 | 480 | 720 | 1080;

const BOLD_FONT_PATH =
  process.env.FFMPEG_BOLD_FONT || 'C:\\Windows\\Fonts\\arialbd.ttf';

export interface VideoDetails {
  duration: number;
  width: number;
  height: number;
  quality: string;
  bitrateKbps: number;
  fileSizeBytes: number;
  fileSizeMB: number;
}

const BITRATE_MAP: Record<Resolution, { video: string; bandwidth: number }> = {
  240: { video: '400k', bandwidth: 400000 },
  360: { video: '800k', bandwidth: 800000 },
  480: { video: '1400k', bandwidth: 1400000 },
  720: { video: '2800k', bandwidth: 2800000 },
  1080: { video: '5000k', bandwidth: 5000000 },
};

function getQualityLabel(width: number, height: number): string {
  const shortSide = Math.min(width, height);
  if (shortSide >= 2160) return '2160p';
  if (shortSide >= 1440) return '1440p';
  if (shortSide >= 1080) return '1080p';
  if (shortSide >= 720) return '720p';
  if (shortSide >= 480) return '480p';
  if (shortSide >= 360) return '360p';
  if (shortSide >= 240) return '240p';
  return `${shortSide}p`;
}

export async function getVideoDetails(videoPath: string): Promise<VideoDetails> {
  const { stdout } = await execFileAsync('ffprobe', [
    '-v', 'quiet',
    '-print_format', 'json',
    '-show_format',
    '-show_streams',
    videoPath,
  ]);

  const metadata = JSON.parse(stdout);
  const videoStream = metadata.streams?.find((s: any) => s.codec_type === 'video');

  if (!videoStream) {
    throw new Error('No video stream found in file');
  }

  let width = Number(videoStream.width);
  let height = Number(videoStream.height);

  const rotation =
    videoStream.tags?.rotate ||
    videoStream.side_data_list?.find((d: any) => d.rotation !== undefined)?.rotation;

  if (Math.abs(Number(rotation)) === 90 || Math.abs(Number(rotation)) === 270) {
    [width, height] = [height, width];
  }

  const duration = Number(metadata.format?.duration || videoStream.duration || 0);
  const rawBitrate = Number(videoStream.bit_rate || metadata.format?.bit_rate || 0);
  const bitrateKbps = Math.round(rawBitrate / 1000);
  const fileSizeBytes = Number(metadata.format?.size || 0);
  const fileSizeMB = Number((fileSizeBytes / (1024 * 1024)).toFixed(2));
  const quality = getQualityLabel(width, height);

  return { duration, width, height, quality, bitrateKbps, fileSizeBytes, fileSizeMB };
}

// function escapeDrawtext(text: string): string {
//   return text
//     .replace(/\\/g, '\\\\')
//     .replace(/:/g, '\\:')
//     .replace(/'/g, "\\'")
//     .replace(/\[/g, '\\[')
//     .replace(/\]/g, '\\]');
// }

// async function burnLabelOntoSegment(
//   segmentPath: string,
//   labelText: string,
//   fontSize: number
// ): Promise<void> {
//   const tempPath = `${segmentPath}.tmp.ts`;
//   const escapedText = escapeDrawtext(labelText);
//   const escapedFont = escapeDrawtext(BOLD_FONT_PATH);

//   // Black bold text, medium font size, solid yellow box background at top-left
//   const vf = [
//     `drawtext=fontfile='${escapedFont}'`,
//     `text='${escapedText}'`,
//     `fontsize=${fontSize}`,
//     `fontcolor=black`,
//     `box=1`,
//     `boxcolor=yellow@1.0`,
//     `boxborderw=8`,
//     `x=16`,
//     `y=16`,
//   ].join(':');

//   await execFileAsync(
//     'ffmpeg',
//     [
//       '-y',
//       '-loglevel',
//       'error',
//       '-i',
//       segmentPath,
//       '-vf',
//       vf,
//       '-c:v',
//       'libx264',
//       '-preset',
//       'fast',
//       '-crf',
//       '20',
//       '-c:a',
//       'copy',
//       '-mpegts_copyts',
//       '1',
//       '-f',
//       'mpegts',
//       tempPath,
//     ],
//     { maxBuffer: 1024 * 1024 * 10 }
//   );

//   await fs.rename(tempPath, segmentPath);
// }

// export async function convertVideoToHLS(
//   videoPath: string,
//   outputPath: string,
//   resolution: Resolution
// ): Promise<string> {
//   await fs.mkdir(outputPath, { recursive: true });

//   const { video: bitrate } = BITRATE_MAP[resolution];
//   const playlistPath = path.join(outputPath, 'index.m3u8');
//   const segmentPattern = path.join(outputPath, 'segment_%03d.ts');

//   const args = [
//     '-y',
//     '-loglevel',
//     'error',
//     '-i',
//     videoPath,
//     '-vf',
//     `scale=-2:${resolution}`,
//     '-c:v',
//     'libx264',
//     '-preset',
//     'fast',
//     '-b:v',
//     bitrate,
//     '-maxrate',
//     bitrate,
//     '-bufsize',
//     `${parseInt(bitrate, 10) * 2}k`,
//     '-g',
//     '48',
//     '-keyint_min',
//     '48',
//     '-sc_threshold',
//     '0',
//     '-c:a',
//     'aac',
//     '-b:a',
//     '128k',
//     '-hls_time',
//     '6',
//     '-hls_playlist_type',
//     'vod',
//     '-hls_segment_filename',
//     segmentPattern,
//     playlistPath,
//   ];

//   await execFileAsync('ffmpeg', args, { maxBuffer: 1024 * 1024 * 10 });

//   const files = (await fs.readdir(outputPath))
//     .filter((f) => /^segment_\d+\.ts$/.test(f))
//     .sort();

//   const numericHeight = parseInt(String(resolution), 10) || 720;
//   const mediumFontSize = Math.max(18, Math.round(numericHeight * 0.035));
//   const qualityLabel = String(resolution).endsWith('p')
//     ? `${resolution} (${bitrate})`
//     : `${resolution}p (${bitrate})`;

//   const concurrency = 4;
//   for (let i = 0; i < files.length; i += concurrency) {
//     const batch = files.slice(i, i + concurrency);
//     await Promise.all(
//       batch.map((fileName) =>
//         burnLabelOntoSegment(
//           path.join(outputPath, fileName),
//           `${fileName} | ${qualityLabel}`,
//           mediumFontSize
//         )
//       )
//     );
//   }

//   return playlistPath;
// }

export async function convertVideoToHLS(videoPath: string, outputPath: string,resolution: Resolution): Promise<string> {
  await fs.mkdir(outputPath, { recursive: true });

  const { video: bitrate } = BITRATE_MAP[resolution];
  const playlistPath = path.join(outputPath, 'index.m3u8');
  const segmentPattern = path.join(outputPath, 'segment_%03d.ts');

  const args = [
    '-y',
    '-loglevel', 'error', 
    '-i', videoPath,
    '-vf', `scale=-2:${resolution}`,
    '-c:v', 'libx264',
    '-preset', 'fast',
    '-b:v', bitrate,
    '-maxrate', bitrate,
    '-bufsize', `${parseInt(bitrate) * 2}k`,
    '-g', '48',          
    '-keyint_min', '48',
    '-sc_threshold', '0',
    '-c:a', 'aac',
    '-b:a', '128k',
    '-hls_time', '6',
    '-hls_playlist_type', 'vod',
    '-hls_segment_filename', segmentPattern,
    playlistPath,
  ];

  await execFileAsync('ffmpeg', args, { maxBuffer: 1024 * 1024 * 10 });
  return playlistPath;
}

export async function createMasterPlaylist(
  baseVideoFolder: string,
  resolutions: Resolution[],
  aspectRatio: number = 16 / 9 
): Promise<string> {
  const lines = ['#EXTM3U'];

  for (const res of resolutions) {
    const calcWidth = Math.round((res * aspectRatio) / 2) * 2;
    lines.push(
      `#EXT-X-STREAM-INF:BANDWIDTH=${BITRATE_MAP[res].bandwidth},RESOLUTION=${calcWidth}x${res}`,
      `${res}p/index.m3u8`
    );
  }

  const masterPath = path.join(baseVideoFolder, 'master.m3u8');
  await fs.writeFile(masterPath, lines.join('\n'), 'utf-8');
  return masterPath;
}

export async function processUploadedVideo(videoPath: string, videoId: string) {
  const details = await getVideoDetails(videoPath);
  const sourceShortSide = Math.min(details.width, details.height);

  const videoOutputDir = path.join(BASE_PROCESSED_DIR, videoId);

  const allTiers: Resolution[] = [360, 480, 720];
  const targetResolutions = allTiers.filter((res) => res <= sourceShortSide);
  if (targetResolutions.length === 0) targetResolutions.push(360);

  await generateThumbnail(videoPath, videoOutputDir, details.duration);

  for (const res of targetResolutions) {
    // Creates ...\processed\<videoId>\360p (and parent folders automatically)
    const tierFolder = path.join(videoOutputDir, `${res}p`);
    await convertVideoToHLS(videoPath, tierFolder, res);
  }

  // Writes ...\processed\<videoId>\master.m3u8
  const masterPlaylist = await createMasterPlaylist(
    videoOutputDir,
    targetResolutions,
    details.width / details.height
  );

  return {
    videoId,
    masterPlaylist,
    details,
    generatedResolutions: targetResolutions,
  };
}

export async function generateThumbnail(
  videoPath: string,
  outputDir: string,
  durationSec: number = 0
): Promise<string | null> {
  await fs.mkdir(outputDir, { recursive: true });
  const thumbPath = path.join(outputDir, "thumb.jpg");
  const seekAt = durationSec >= 2 ? "00:00:02" : "00:00:00";
  try {
    await execFileAsync("ffmpeg", [
      "-y",
      "-loglevel", "error",
      "-ss", seekAt,
      "-i", videoPath,
      "-vframes", "1",
      "-q:v", "3",
      thumbPath,
    ]);
    return thumbPath;
  } catch (err) {
    console.warn("Thumbnail generation failed (non-fatal):", err);
    return null;
  }
}

// const url = String.raw`videos/original/17960419822842d6686a0-9861-4363-85d3-d4406716caf7.mp4`;
// const result = await processUploadedVideo(url,"draft-1");
// console.log(result);