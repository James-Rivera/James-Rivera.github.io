import { getProject } from './projects.js';

const base = '/work/konektado/';

function requiredProject(slug) {
  const project = getProject(slug);
  if (!project) throw new Error(`Unknown project: ${slug}`);
  return project;
}

export const versions = [
  {
    key: 'research',
    name: 'Research',
    path: base + 'research/',
    title: 'KONEKTADO Research — Finding local services in Sto. Tomas',
    summary: 'Our capstone app helps residents in Sto. Tomas discover nearby service providers and see how their profiles and qualifications were verified.',
    destination: 'https://demo.konektado.app',
    destinationLabel: 'Open research app',
    cover: '/images/konektado-jobs-feed-mockup.webp',
    alt: 'The KONEKTADO research app showing nearby jobs on a phone',
    evidence: 'React Native + Expo for onboarding · Supabase for auth and data',
  },
  {
    key: 'hackathon',
    name: 'Hackathon',
    path: base + 'hackathon/',
    title: 'KONEKTADO Hackathon — From a Taglish request to provider recommendations',
    summary: 'We forked the capstone and reworked the flow around AI: describe the job in Taglish, then get nearby provider recommendations.',
    destination: 'https://konektado.app',
    destinationLabel: 'Visit public showcase',
    cover: '/images/konektado-matching-preview.webp',
    alt: 'Taglish request for an electrician in the hackathon recording',
    award: '3rd Runner-Up · PUP Hackathon 2026',
    evidence: 'Natural-language input · Request extraction · Provider matching',
  },
];

export const selectedWork = [
  {
    ...requiredProject('photodesk'),
    image: '/images/photodesk-editor.webp',
    imageAlt: 'PhotoDesk template editor with the CJNET Normal preset selected and an A4 sheet of ten sample prints',
    caseTitle: 'PhotoDesk — From photo crop to print-ready A4',
    summary: 'CJNET staff crop ID photos, pick a preset and export a print-ready A4 sheet from one tool.',
    opening: 'CJNET staff needed a repeatable way to lay out ID photos at exact sizes. I built PhotoDesk’s crop controls, reusable presets and PDF workflow. The shop adopted it for photo preparation and print layouts.',
    proof: 'Used at CJNET',
    evidence: 'Next.js · TypeScript · pdf-lib',
    diagram: [['Adjust the crop', 'Frame the photo'], ['Choose a preset', 'Set print sizes and quantities'], ['Export A4', 'Print or download the PDF']],
  },
  {
    ...requiredProject('flowpress'),
    caseTitle: 'FlowPress — From a customer’s phone to the print counter',
    summary: 'Customers scan a QR code and upload their documents. Staff open the files directly from customer folders on the shop PC.',
    opening: 'In our shop, customers brought flash drives or sent files through chat. I worked on the upload interface, backend handoff and deployment so staff could open files from customer folders. CJNET kept the upload workflow and skipped the custom queue and captive portal.',
    proof: 'Upload workflow used at CJNET',
    evidence: 'Next.js · TypeScript · LAN deployment',
    diagram: [['Scan the QR', 'Open the upload page'], ['Send files', 'Upload from a phone'], ['Customer folder', 'Staff opens files on the shop PC']],
  },
  {
    ...requiredProject('solesource'),
    caseTitle: 'SoleSource — Building a PHP and MySQL storefront',
    summary: 'A sneaker storefront that connects product search, accounts and checkout with order and voucher handling.',
    opening: 'I worked across the storefront, PHP session handling and MySQL integration to connect browsing and checkout. The project demonstrates a complete order flow and a voucher REST API.',
    proof: 'Full-stack commerce project',
    evidence: 'PHP · MySQL · JavaScript',
  },
  {
    ...requiredProject('homelab'),
    caseTitle: 'AVERA Homelab — Running my own services on Ubuntu',
    summary: 'An Ubuntu homelab running containerized services for file access, DNS and remote administration.',
    opening: 'I set up and administer an Ubuntu host for services I use and maintain. Docker runs Nextcloud and Pi-hole. Operating the original FlowPress deployment here showed me why the shop’s upload path needed to move on-site.',
    proof: 'Self-hosted and maintained',
    evidence: 'Ubuntu · Docker · DNS',
    diagram: [['Ubuntu host', 'Runs Docker Compose'], ['Nextcloud + Pi-hole', 'File access and DNS'], ['Remote access', 'Cloudflare Tunnel and Tailscale']],
  },
];

export const overviewPath = base;
