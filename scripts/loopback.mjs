// Correct CLI/Docker versions that explicitly override the documented network bind default.
// Recreates only the two exact project containers; named volumes and configuration are retained.
import http from 'node:http';
const socketPath = process.platform === 'win32' ? '//./pipe/docker_engine' : '/var/run/docker.sock';
function request(method, path, body) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : '';
    const req = http.request(
      {
        socketPath,
        path,
        method,
        headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) },
      },
      (res) => {
        let text = '';
        res.on('data', (c) => (text += c));
        res.on('end', () => {
          if (res.statusCode >= 400) reject(Error(`Docker ${res.statusCode}: ${text}`));
          else resolve(text ? JSON.parse(text) : null);
        });
      },
    );
    req.on('error', reject);
    req.end(data);
  });
}
function archive(method, path, data) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        socketPath,
        path,
        method,
        headers:
          method === 'PUT'
            ? { 'Content-Type': 'application/x-tar', 'Content-Length': data.length }
            : {},
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () =>
          res.statusCode >= 400
            ? reject(Error(`Docker archive ${res.statusCode}`))
            : resolve(Buffer.concat(chunks)),
        );
      },
    );
    req.on('error', reject);
    req.end(data);
  });
}
for (const name of ['supabase_db_SwiggyCampus', 'supabase_kong_SwiggyCampus']) {
  const c = await request('GET', `/containers/${name}/json`);
  if (c.Name !== `/${name}` || !c.HostConfig.NetworkMode.includes('campus_private_local'))
    throw Error('Project ownership guard failed.');
  const bindings = c.HostConfig.PortBindings;
  if (
    Object.values(bindings)
      .flat()
      .every((b) => b.HostIp === '127.0.0.1')
  )
    continue;
  for (const list of Object.values(bindings))
    for (const binding of list) binding.HostIp = '127.0.0.1';
  const networks = Object.fromEntries(
    Object.entries(c.NetworkSettings.Networks).map(([name, n]) => [
      name,
      { Aliases: n.Aliases?.filter((a) => a !== c.Id.substring(0, 12)), IPAMConfig: null },
    ]),
  );
  const home = name.includes('_kong_')
    ? await archive('GET', `/containers/${name}/archive?path=/home/kong`)
    : null;
  await request('POST', `/containers/${name}/stop?t=10`);
  await request('DELETE', `/containers/${name}`); // No volume deletion.
  await request('POST', `/containers/create?name=${name}`, {
    ...c.Config,
    HostConfig: c.HostConfig,
    NetworkingConfig: { EndpointsConfig: networks },
  });
  if (home) await archive('PUT', `/containers/${name}/archive?path=/home`, home);
  await request('POST', `/containers/${name}/start`);
  console.log(`${name}: ports restricted to 127.0.0.1; data retained.`);
}
