const tag = process.argv[2] ?? 'v0.1.0';
if (!/^v\d+\.\d+\.\d+$/.test(tag)) {
  console.error(
    JSON.stringify({ level: 'ERROR', event: 'invalid-release-tag', tag }),
  );
  process.exit(1);
}
console.log(JSON.stringify({ level: 'INFO', event: 'release-tag-valid', tag }));
