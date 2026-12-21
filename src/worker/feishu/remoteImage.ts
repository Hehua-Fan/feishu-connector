import { randomUUID } from 'node:crypto'
import path from 'node:path'
import { findBinary, spawnCli } from '../agents/cliRunner'

/** The destination is an explicitly configured OpenSSH alias for this Bot's Orca environment. */
export async function sendImageToSshHost(host: string, localPath: string): Promise<string> {
  if (!/^[A-Za-z0-9][A-Za-z0-9_.-]*$/.test(host)) throw new Error('Invalid SSH host alias')
  const ext = path.extname(localPath)
  if (!/^\.(png|jpg|webp|gif|bmp)$/.test(ext)) throw new Error('Invalid image extension')
  const ssh = await findBinary('ssh')
  if (!ssh) throw new Error('OpenSSH client unavailable')
  const name = `screenshot_${randomUUID()}${ext}`
  const script = [
    'set -eu',
    'umask 077',
    'dir="$HOME/.cache/feishu-connector/images"',
    'mkdir -p "$dir"',
    'find "$dir" -type f -name "screenshot_*" -mmin +1440 -delete',
    'tmp=$(mktemp "$dir/.upload.XXXXXXXX")',
    'trap \'rm -f "$tmp"\' EXIT',
    'cat > "$tmp"',
    `mv "$tmp" "$dir/${name}"`,
    `printf '%s\\n' "$dir/${name}"`
  ].join('\n')
  const res = await spawnCli({
    binaryPath: ssh,
    args: ['-T', '-o', 'BatchMode=yes', '-o', 'StrictHostKeyChecking=yes', '-o', 'ConnectTimeout=5', host, script],
    stdinFile: localPath,
    signal: AbortSignal.timeout(30_000)
  })
  const remotePath = res.stdout.trim().split('\n').at(-1) || ''
  if (res.exitCode !== 0 || !remotePath.startsWith('/') || !remotePath.endsWith('/' + name)) {
    throw new Error('Image transfer failed; check SSH host, key and known_hosts')
  }
  return remotePath
}
