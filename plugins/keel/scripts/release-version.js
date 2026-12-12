"use strict";

const releaseVersion = "(?:0|[1-9]\\d*)\\.(?:0|[1-9]\\d*)\\.(?:0|[1-9]\\d*)"
  + "(?:-[0-9A-Za-z-]+(?:\\.[0-9A-Za-z-]+)*)?";
const versionLine = new RegExp(`^keel (${releaseVersion})$`);
const protocolMarker = new RegExp(`<!--\\s*keel:start\\s+version=(${releaseVersion})\\s*-->`);
const exactVersion = new RegExp(`^(${releaseVersion})$`);

function compareReleaseVersions(a, b) {
  if (!exactVersion.test(a) || !exactVersion.test(b)) return null;
  const split = (version) => {
    const separator = version.indexOf("-");
    const base = separator === -1 ? version : version.slice(0, separator);
    const prerelease = separator === -1 ? [] : version.slice(separator + 1).split(".");
    return { base: base.split(".").map(Number), prerelease };
  };
  const left = split(a);
  const right = split(b);
  for (let index = 0; index < 3; index += 1) {
    const difference = left.base[index] - right.base[index];
    if (difference !== 0) return difference;
  }
  if (left.prerelease.length === 0 || right.prerelease.length === 0) {
    return Number(right.prerelease.length > 0) - Number(left.prerelease.length > 0);
  }
  for (let index = 0; index < Math.min(left.prerelease.length, right.prerelease.length); index += 1) {
    const x = left.prerelease[index];
    const y = right.prerelease[index];
    if (x === y) continue;
    const xNumeric = /^\d+$/.test(x);
    const yNumeric = /^\d+$/.test(y);
    if (xNumeric && yNumeric) return Number(x) - Number(y);
    if (xNumeric !== yNumeric) return xNumeric ? -1 : 1;
    return x < y ? -1 : 1;
  }
  return left.prerelease.length - right.prerelease.length;
}

module.exports = { compareReleaseVersions, exactVersion, protocolMarker, versionLine };
