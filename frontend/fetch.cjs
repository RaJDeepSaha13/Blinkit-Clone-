const fs = require('fs');
const https = require('https');

const categories = [
  { id: 6, q: 'frozen+food' },
  { id: 7, q: 'raw+meat' },
  { id: 8, q: 'shampoo+bottle' },
  { id: 9, q: 'pharmacy+pills' },
  { id: 10, q: 'dog+food' },
  { id: 11, q: 'baby+toys' },
  { id: 12, q: 'household+items' },
  { id: 14, q: 'cleaning+supplies' },
  { id: 16, q: 'stationery+pens' }
];

async function fetchImage(q) {
  return new Promise((resolve) => {
    https.get('https://unsplash.com/s/photos/' + q, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        const match = data.match(/https:\/\/images\.unsplash\.com\/photo-[a-zA-Z0-9-]+[^\&\"\?]*/);
        if (match) {
          resolve(match[0] + '?w=200&h=200&fit=crop');
        } else {
          resolve('https://placehold.co/200x200?text=' + q);
        }
      });
    }).on('error', () => resolve('https://placehold.co/200x200?text=' + q));
  });
}

async function run() {
  const results = {};
  for (const c of categories) {
    results[c.id] = await fetchImage(c.q);
    console.log('Got', c.id, results[c.id]);
  }
  fs.writeFileSync('img_urls.json', JSON.stringify(results, null, 2));
}
run();
