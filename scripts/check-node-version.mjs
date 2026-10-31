// Keep this floor aligned with Dockerfile and package.json after security updates.
export function isSupportedNode(version) {
  if (!/^22\.\d+\.\d+$/.test(version)) return false;
  const [, minor, patch] = version.split('.').map(Number);
  return minor > 23 || (minor === 23 && patch >= 4);
}

if (!isSupportedNode(process.versions.node)) {
  throw new Error(`Node.js ${process.versions.node} is not supported. Install Node.js 22.23.4 or a newer 22.x security release, reopen your terminal, and check node --version. See docs/operations/NODE_SECURITY.md.`);
}
console.log(`Node.js ${process.versions.node}: runtime version check passed.`);
