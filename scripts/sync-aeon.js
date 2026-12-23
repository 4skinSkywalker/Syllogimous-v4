const https = require('https');
const fs = require('fs/promises');
const path = require('path');

const root = path.resolve(__dirname, '..');
const repository = '4skinSkywalker/Aeon-Flexx-CSS';
const headers = {
    'User-Agent': 'Syllogimous-v4',
    'Accept': 'application/vnd.github+json'
};

function download(url, redirects = 0) {
    return new Promise((resolve, reject) => {
        const request = https.get(url, { headers, timeout: 30000 }, response => {
            if ([301, 302, 303, 307, 308].includes(response.statusCode) && response.headers.location) {
                response.resume();
                if (redirects >= 5) {
                    reject(new Error(`Too many redirects while fetching ${url}`));
                    return;
                }
                download(new URL(response.headers.location, url).href, redirects + 1).then(resolve, reject);
                return;
            }
            if (response.statusCode !== 200) {
                response.resume();
                reject(new Error(`HTTP ${response.statusCode} while fetching ${url}`));
                return;
            }
            const chunks = [];
            response.on('data', chunk => chunks.push(chunk));
            response.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
            response.on('error', reject);
        });
        request.on('timeout', () => request.destroy(new Error(`Timeout while fetching ${url}`)));
        request.on('error', reject);
    });
}

async function sync() {
    const metadata = JSON.parse(await download(`https://api.github.com/repos/${repository}/commits/main`));
    const commit = metadata.sha;
    if (typeof commit !== 'string' || !/^[a-f0-9]{40}$/.test(commit)) {
        throw new Error('Unable to resolve the Aeon Flexx main branch');
    }

    const files = [
        ['aeon-flexx.css', 'src/assets/css/aeon-flexx.css'],
        ['aeon-flexx.js', 'src/assets/js/aeon-flexx.js']
    ];
    // Resolve main once so CSS and JavaScript always come from the same revision.
    const contents = await Promise.all(files.map(([source]) =>
        download(`https://raw.githubusercontent.com/${repository}/${commit}/${source}`)
    ));
    if (contents.some(content => !content.trim())) throw new Error('Aeon Flexx returned an empty file');

    for (let i = 0; i < files.length; i++) {
        const destination = path.join(root, files[i][1]);
        const current = await fs.readFile(destination, 'utf8').catch(error => {
            if (error.code === 'ENOENT') return '';
            throw error;
        });
        if (current.replace(/\r\n/g, '\n') !== contents[i].replace(/\r\n/g, '\n')) {
            await fs.mkdir(path.dirname(destination), { recursive: true });
            await fs.writeFile(destination, contents[i], 'utf8');
        }
    }
    console.log(`Aeon Flexx main synchronized (${commit.slice(0, 7)}).`);
}

sync().catch(error => {
    console.error(`Could not synchronize Aeon Flexx: ${error.message}`);
    process.exitCode = 1;
});
