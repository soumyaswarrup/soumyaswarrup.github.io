const NL = 'https://www.linkedin.com/newsletters/opensec-weekly-7224090788576555011/';
export const PROJECTS = [
  { name: 'InfoSec Tools', img: 'infosec-tools', url: 'https://www.infosectools.site', cta: 'Open the tools', text: 'More than 1,200 free security tools that run in your browser, so what you paste stays with you.' },
  { name: 'OpenSec Weekly', img: 'opensec-weekly', url: NL, cta: 'Read it', text: "Where I write about what's happening in security. I run it on my own." },
  { name: 'Ship or Sink', img: 'ship-or-sink', url: 'https://github.com/soumyaswarrup/ship-or-sink', cta: 'See it on GitHub', text: 'Checks an AI-built app before launch for leaked keys, open tables and endpoints anyone can abuse.' },
  { name: 'FlowType', img: 'flowtype', url: 'https://github.com/soumyaswarrup/FlowType', cta: 'See it on GitHub', text: 'Hold a key, talk, and it types into any app. The speech recognition runs on your own computer.' },
  { name: 'Travel Wrapped', img: 'travel-wrapped', url: 'https://travel-wrapped-red.vercel.app', cta: 'Wrap your year', text: 'Every trip you took this year, played back as a story with a map video and share cards.' },
  { name: 'Dear 2026', img: 'dear-2026', url: 'https://dear-2026-studio.vercel.app', cta: 'Make a film', text: 'Turns your photos and clips into a short film with music. Everything stays on your device.' },
  { name: 'Decoy Dash', img: 'decoy-dash', url: '/decoy-dash/', cta: 'Play', text: "You're a rogue bot inside a power plant's network, and every easy way in is a trap." },
  { name: 'Shootout', img: 'shootout', url: '/shootout/', cta: 'Play', text: "Make a finger gun at your webcam and shoot the intruders. Don't hit the real PLCs." },
  { name: 'Bug Hunt', img: 'bug-hunt', url: '/whos-in-your-code/', cta: 'Send the ants', text: 'Sends ants into any GitHub repo to find packages with known CVEs. Fan-made, inspired by CodeAnt AI.' },
  { name: 'Merge Rush', img: 'merge-rush', url: '/merge-rush/', cta: 'Play', text: 'Fly your pull request to production without getting flagged. Also inspired by CodeAnt AI.' }
];
export const TRAILS = {
  himachal: { seed: 3, places: [
    { name: 'Shimla', kind: 'train' }, { name: 'Kinnaur', kind: 'orchard' }, { name: 'Kalpa', kind: 'village' }, { name: 'Yulla Kanda', kind: 'laketemple', water: true }, { name: 'Sojha', kind: 'camp' },
    { name: 'Jibhi', kind: 'treehouse' }, { name: 'Tirthan', kind: 'river', water: true }, { name: 'Bir Billing', kind: 'gliders' }, { name: 'Dharamshala', kind: 'stupa' }, { name: 'McLeod Ganj', kind: 'flags' }] },
  uttarakhand: { seed: 7, places: [
    { name: 'Haridwar', kind: 'ghat', water: true }, { name: 'Rishikesh', kind: 'bridge', water: true }, { name: 'Chakrata', kind: 'treehouse' }, { name: 'Mussoorie', kind: 'village' }, { name: 'Landour', kind: 'cafe' },
    { name: 'Dhanaulti', kind: 'camp' }, { name: 'Kanatal', kind: 'domes' }, { name: 'Chopta', kind: 'temple' }, { name: 'Rudranath', kind: 'shrine' }, { name: 'Mukteshwar', kind: 'orchard' }] }
};
