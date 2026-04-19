function isValidUrl(candidate) {
  try {
    const parsed = new URL(candidate);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch (_error) {
    return false;
  }
}

function isAliasValid(alias) {
  return /^[a-zA-Z0-9_-]{4,30}$/.test(alias);
}

module.exports = {
  isValidUrl,
  isAliasValid,
};
