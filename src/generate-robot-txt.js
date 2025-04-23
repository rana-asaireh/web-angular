const fs = require('fs');
const dotenv = require('dotenv');
dotenv.config();
const appearInSearchEngine = process.env.appearInSearchEngine === 'true';
const content = appearInSearchEngine ? `User-agent: *\nDisallow:` : `User-agent: *\nDisallow: /`;

fs.writeFileSync('src/assets/dist/robots.txt', content);
console.log(`robots.txt written with ${appearInSearchEngine ? 'disallow' : 'allow'} rules`);
