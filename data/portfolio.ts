// ============================================================
// SINGLE SOURCE OF TRUTH FOR ALL PORTFOLIO CONTENT
//it flows to every part of the site.
// ============================================================

// ---------- Shared Types ----------

export interface QuestTweet {
  id: string
  handle: string
  url: string
}

export interface QuestSponsor {
  name: string
  logo?: string | null
  url?: string
}

/* The long-form write-up behind a side quest. Only quests that have one of
   these can expand in the modal; everything else renders as before. */
export interface QuestDetail {
  kicker: string
  date: string
  /* One short line, used by the LATEST marker on the home page. \n breaks it
     into separate blocks. */
  hook: string
  /* A substring of `hook` to lift to white. The site has two text colours --
     white for headings, #D3D3D3 for body -- so this is emphasis using the
     hierarchy that already exists rather than a third style. */
  hookHighlight?: string
  story: string[]
  stats?: { value: string; label: string }[]
  sponsors?: QuestSponsor[]
  gallery?: { src: string; alt: string }[]
  tweets?: QuestTweet[]
}

export interface SideQuest {
  id: string
  title: string
  description: string
  image: string | null
  ctaText: string
  ctaLink: string
  /* Optional, all of them. A quest without these behaves exactly as before. */
  slug?: string
  imageFit?: "cover" | "contain"
  /* Flags the quest the home-page marker points at. */
  latest?: boolean
  detail?: QuestDetail
}

export interface GrowthJam {
  id: string
  title: string
  description: string
  image: string | null
  ctaText: string
  ctaLink: string
}

export interface Achievement {
  text: string
  links?: { text: string; url: string }[]
}

export interface Experience {
  company: string
  companyUrl?: string
  role: string
  duration: string
  location: string
  achievements: Achievement[]
  tech?: string
}

export interface ContactInfo {
  value: string
  url: string
}

export interface Contact {
  [key: string]: ContactInfo
}

export interface WritingContent {
  professional: Array<{
    year: number
    blogs: Array<{
      title: string
      url: string
      label: string
    }>
  }>
  personal: Array<{
    title: string
    url: string
    label: string
  }>
}

export interface AboutContent {
  mainContent: string
  socialLinks: {
    twitter: string
    telegram: string
    linkedin: string
  }
}

export interface Milestone {
  id: string
  x: number
  y: number
  image: string
  caption: string
  xLabel: string
}

// ---------- Section Keys ----------

export type DotInfoKey = 'writing' | 'experience' | 'sideQuests' | 'github' | 'contact' | 'growthJams'
export const dotKeys: DotInfoKey[] = ['writing', 'experience', 'sideQuests', 'github', 'contact', 'growthJams']

// ---------- Content Data ----------

export const aboutMe = {
  title: "About Me",
  type: "about" as const,
  content: {
    mainContent: "",
    socialLinks: {
      twitter: "https://x.com/sidisgame",
      telegram: "https://t.me/sidisgame",
      linkedin: "https://www.linkedin.com/in/sidharth-kumthekar04r-70772b1a7/",
    },
  } satisfies AboutContent,
}

export const milestones: Milestone[] = [
  { id: "1", x: 10, y: 15, image: "/schoolbiz.jpg", caption: "School time Bizznesss", xLabel: "2014" },
  { id: "2", x: 25, y: 35, image: "/act.jpg", caption: "Sid + Humor + Acting = Housefull Show", xLabel: "2017" },
  { id: "3", x: 40, y: 55, image: "/standup.mp4", caption: "First Highschool standup", xLabel: "2019" },
  { id: "4", x: 60, y: 75, image: "/demo.jpeg", caption: "Genesis demo - Solana HH'23", xLabel: "2023" },
  { id: "5", x: 75, y: 85, image: "/football.jpeg", caption: "Always in the game", xLabel: "2023" },
  { id: "6", x: 90, y: 95, image: "/award.jpeg", caption: "Won best Int'l achievements award", xLabel: "2024" },
  { id: "7", x: 95, y: 80, image: "/tshirtpilot.jpeg", caption: "Launched clothing brand for nerds", xLabel: "2024" },
]

export const sideQuests: SideQuest[] = [
  {
    id: "5",
    title: "Scrap It",
    description: "Uber for door to door domestic scrap collection. Find nearby scrap collectors - schedule pickup from doorstep. Dignifying lives of domestic scrap pedlars :) ",
    image: "/scrapit.png",
    ctaText: "Copyright Granted",
    ctaLink: "https://drive.google.com/file/d/1pb4pXkibDCQ8lhc1VYRMq77WH1PjlWZ-/view",
  },
  {
    id: "7",
    title: "BaldyCollector",
    description: "Scan Bald Legends at Solana Baldpoint'25 (Breakpoint). Top the Bald Counter Leaderboard. Win $bald airdrop from the Baldcoin community (NFA!!)  ",
    image: "/baldycollector.jpeg",
    ctaText: "Try Here (no wallet connection required)",
    ctaLink: "https://baldycollector.vercel.app",
  },
  {
    id: "6",
    title: "Get Me a Tshirt Daddy",
    description: "Meme merch clothing brand for nerds.",
    image: "/tee.png",
    ctaText: "Learn More",
    ctaLink: "https://slight-imagine-556149.framer.app/",
  },
  {
    id: "4",
    title: "easyBD",
    description: "Fully automated lead management bot for crypto BDs. Manages all inbound queries, scores and filters them, assigns leads to your BD team, coordinates and tracks conversions. Even BDs deserve a clean TG inbox.",
    image: "/easybd.png",
    ctaText: "Get Early Access",
    ctaLink: "https://easybd.vercel.app/",
  },
  {
    id: "3",
    title: "Clipping for Raiku",
    description: "Clipping podcast and community calls for Raiku. 100k+ views",
    image: "/clippingforraiku.png",
    ctaText: "Visit Raiku",
    ctaLink: "https://raiku.com",
  },
  {
    id:"2",
    title:"Claude for xyz",
    description:"A repository of all startups who apparently are building 'claude for marketing','claude for outreach', and more..",
    image:"/claudefor.png",
    ctaText:"visit",
    ctaLink:"https://claudefor.xyz",
  },
  {
    id:"1",
    title:"Automated Clipping Tool",
    description:"Automatically finds 10-12 clippable segments, adds captions, removes noise and exports in one click",
    image:"/clip.jpeg",
    ctaText:"DM for access",
    ctaLink:"https://x.com/sidisgame/status/2088252357222252951?s=20",
  },
  {
    id: "8",
    slug: "royal-guard-breakpoint-2026",
    title: "Royal Guard of Breakpoint",
    description:
      "Solana Breakpoint came to London, so I turned up dressed as a British royal guard - and then sold the advertising space on the uniform. Projects bid for a spot, the winners got branded onto the outfit, and the whole thing walked the conference as a billboard.",
    image: "/bp26_side_quest/2122964607195041887-1.jpg",
    imageFit: "contain",
    ctaText: "See it on X",
    ctaLink: "https://x.com/sidisgame/status/2122964607195041887",
    latest: true,
    detail: {
      kicker: "Solana Breakpoint 2026 - London",
      date: "November 2026",
      hook:
        'Turned my British Royal Guard outfit into ad space at Solana Breakpoint 2026\n' +
        'a "Purple Cow" stunt that put GMGN, Brave and more projects in front of the crowd.',
      hookHighlight: "British Royal Guard",
      story: [
        "Breakpoint 2026 landed in London, which made the costume choose itself: a Guards tunic in full ceremonial red, gold buttons and epaulettes down the front, worn with a pair of visor shades no actual royal guard has ever been issued.",
        "The actual side quest was the business model. Rather than wear my own branding, I auctioned the surface area. Projects bid for advertisement spots on the outfit, and the winning bids were branded onto the uniform before the conference floor opened.",
        "Then I just walked it. A royal guard covered in sponsor logos is hard to walk past at a Solana conference, and the outfit picked up a steady run of attention and media coverage across the week - which is exactly what the projects who bid were buying.",
      ],
      // TODO(sid): real figures - spots sold, bids received, reach. The row
      // hides itself while this array is empty.
      stats: [],
      // Read off the uniform in the photos. TODO(sid): add `url` and `logo`
      // for each - the strip renders the name when there is no logo file.
      sponsors: [
        { name: "Brave" },
        { name: "BAT" },
        { name: "openapps.xyz" },
        { name: "Solana" },
        { name: "GMGN" },
        { name: "AMUA" },
        { name: "tokenised GBP" },
        { name: "SP3ND" },
      ],
      gallery: [
        {
          src: "/bp26_side_quest/2122964607195041887-2.jpg",
          alt: "The back of the tunic, embroidered with Brave, BAT and openapps.xyz",
        },
        {
          src: "/bp26_side_quest/2122964607195041887-3.jpg",
          alt: "With the tailor who stitched the sponsor logos onto the uniform",
        },
      ],
      tweets: [
        { id: "2122964607195041887", handle: "sidisgame", url: "https://x.com/sidisgame/status/2122964607195041887" },
        { id: "2122954344530096271", handle: "solana", url: "https://x.com/solana/status/2122954344530096271" },
        { id: "2123171882308718912", handle: "jasonrodrigues", url: "https://x.com/jasonrodrigues/status/2123171882308718912" },
      ],
    },
  },
]

export const growthJams: GrowthJam[] = [
  {
    id: "privy",
    title: "Content & Growth Suggestions for Privy",
    description: "A new core narrative for @privy_io's socials, content formats beyond partner reposts, and quick growth engineering tips for discovery and acquisition",
    image: "/privy_growthtips.png",
    ctaText: "Read the playbook",
    ctaLink: "https://drive.google.com/file/d/1KhUIFqz0KuWkHAUDj5liy7gSsHnF0P2q/view?usp=sharing",
  },
  {
    id:"5",
    title:"5 Branding Suggestions for Jupiter",
    description:"Brand growth ideas, jupipurr yearbook for breakpoint'26, institutional friendly content",
    image:"/jupiter.png",
    ctaText:"quick look",
    ctaLink:"https://docs.google.com/document/d/1aTig4K_tyH8waW4n_J51NlLX-uhdWUe6B_Ny7g0qePo/edit?usp=sharing",
  },
  {
    id:"2",
    title:"5 Growth & Marketing Tips for Altitude",
    description:"lead magnets, seo improvements, Branding suggestions, branded tissues and toilet papers",
    image:"/altitude.png",
    ctaText:"3 min read",
    ctaLink:"https://docs.google.com/document/d/1iTA4SI1J_jUVL79_5EYMbAz0pHG00YaIEXU_lbnTqz8/edit?usp=sharing",
  },
  {
    id: "1",
    title: "Growth Tips for Superscaling Dynamic",
    description: "Focused on strengthening 3 key pillars: 1) Narrative & Brand Positioning || 2) Distribution & Activation || 3) Education & Thought Leadership ",
    image: "/dynamic_growthtips.jpg",
    ctaText: "Complete Revelation",
    ctaLink: "https://www.notion.so/Growth-Marketing-Tips-to-Super-Scale-Dynamic-1ce3f0bf4809806da9fcf4b35aa443b4?pvs=4",
  },
  {
    id: "3",
    title: "Content & Growth Hacking Tips for Crossmint",
    description: "Crossmint is a dev tool provider for crypto apps - known best for its user onboarding tools, payment rails and AI agent SDKs",
    image: "/crossmint_growthtips.png",
    ctaText: "Know More",
    ctaLink: "https://docs.google.com/document/d/1WfQIx86dZHiQcpsvrI7XG_RSPAnAJIpwx98o0yuKYjA/edit?usp=sharing",
  },
  {
    id:"4",
    title:"10 Growth Tips to Hyper Scale FluxRPC",
    description:"Benchmarking tool lead magnets, Ecosystem expansion, Content Marketing",
    image:"/fluxrpc.png",
    ctaText:"max 4 min read",
    ctaLink:"https://docs.google.com/document/d/1uH6FlpPFnskVWjkeUFfFN573pz1BvWeKsj1aBbow5wk/edit?usp=sharing",
  },
  {
    id: "6",
    title: "Marketing Ideas for super scaling Phantom's adoption",
    description: "Focused on User Incentives & Community Love",
    image: "/phantom_growthtips.png",
    ctaText: "Glance in detail",
    ctaLink: "https://docs.google.com/document/d/1jRo-ISJNKPz_2FEaOLZ35OiTt4KZ4HW-mWuHyAqhdm8/edit?usp=sharing",
  },
  {
    id: "7",
    title: "3 Easy tips for turbocharging the Eclipse Ecosystem",
    description: "marketing-focused tips for shaping, sustaining, and expanding Eclipse's ecosystem around the globe!",
    image: "/eclipse_growthtips.png",
    ctaText: "Here's How",
    ctaLink: "https://docs.google.com/document/d/1fCZSz4u4iXt0oObJUA6Lw-ng4yRsTwgHmKSAtw6uBcc/edit?usp=sharing",
  },
]

export const writing: WritingContent = {
  professional: [

    {
      year: 2026,
      blogs: [
        { title: "WTF Happened to Chain Abstraction?", url: "https://x.com/PushChain/status/2049140764924616775", label: "Case Study & Research" },
        {title:"How do AI Agents Transact Onchain?",url:"https://x.com/PushChain/status/2084296038744219690?s=20",label:"Explainer"},
        {title:"Understanding Crypto AI Agent Stack(Layer by Layer)", url:"https://x.com/PushChain/status/2081756011715875292?s=20",label:"Explainer"},
        {title:"Same Stock, Two Prices - And almost nobody can profit from it",url:"https://x.com/PushChain/status/2074909887050686837?s=20",label:"Case Study & Research"},
        {title:"Highest Revenue Generating Crypto AI Agent Protocols of 2026 ",url:"https://x.com/PushChain/status/2086831112811409449?s=20",label:"Case Study & Research"},
        {title:"AI Agent Identities in Crypto: Everything You Need To Know",url:"https://x.com/PushChain/status/2089372640834417130?s=20",label:"Explainer"},
        { title: "How Universal Fee Abstraction Works", url: "https://push.org/blog/how-universal-abstraction-works/", label: "Explainer" },
        { title: "How Universal Transaction Works", url: "https://push.org/blog/how-universal-transaction-works/", label: "Explainer" },
      ],
    },

  
    {
      year: 2025,
      blogs: [
        { title: "Is Push Chain Another L1?", url: "https://push.org/blog/another-l1/", label: "Explainer" },
        { title: "What are Universal Executor Accounts (UEAs) and How do they work?", url: "https://push.org/blog/what-are-universal-executor-accounts/", label: "Explainer" },
      ],
    },
    {
      year: 2024,
      blogs: [
        {title:"EIP 3664: Full Guide to Advanced NFT Properties",url:"https://www.cyfrin.io/blog/eip-3664-full-guide-to-nft-properties",label:"Tutorial"},
        { title: "Understanding Proof of Stake and Push Chain", url: "https://push.org/blog/understand-proof-of-stake/", label: "Explainer" },
        { title: "Why Push Chain?", url: "https://push.org/blog/why-push-chain/", label: "Case Study & Research" },
        { title: "How Wallets Use Push to Become a Super App", url: "https://push.org/blog/how-wallets-use-push-to-become-a-super-app/", label: "Case Study & Research" },
        { title: "Interoperable Communications: Moving Across an Open Web with Push", url: "https://push.org/blog/interoperable-communications-moving-across-an-open-web-with-push/", label: "Case Study & Research" },
      ],
    },
    {
      year: 2023,
      blogs: [
        { title: "Modular vs Monolithic Blockchains", url: "https://www.alchemy.com/overviews/modular-vs-monolithic-blockchains", label: "Explainer" },
        { title: "Permissionless vs Permissioned Blockchains", url: "https://www.alchemy.com/overviews/permissionless-vs-permissioned-blockchains", label: "Explainer" },
        { title: "Solana Program Library", url: "https://www.alchemy.com/overviews/solana-program-library", label: "Tutorial" },
      ],
    },
    {
      year: 2022,
      blogs: [
        { title: "Polkadot vs Ethereum: The Full Comparison", url: "https://x.com/VittoStack", label: "Explainer" },
      ],
    },
  ],
  personal: [
    {title:"4 Key Product Marketing Frameworks Taught at Harvard",url:"https://x.com/sidisgame/status/2087212126121382085?s=20",label:"Explainer"},
    {title:"What Made Me Buy a $140 Shoe I Never Planned to ( Lesson for Marketers and Salespeople )",url:"https://x.com/sidisgame/status/2034923644829540465?s=20",label:"Hot Take"},
    {title: "Arbitrum needs to improve. 4 Reasons it's not able to overtake Base",url:"https://x.com/multichain_sid/status/2018315775493456358?s=20",label:"Hot Take"},
    { title: "Understanding Push Protocol: A Web3 Communication Tale from A to P", url: "https://medium.com/@kumthekarsid/understanding-push-protocol-a-web3-communication-tale-from-a-to-p-c0c29274211f", label: "Explainer" },
    { title: "The Google-Powered Blockchain Node Engine", url: "https://medium.com/@kumthekarsid/the-google-powered-blockchain-node-engine-8009b33a3ef1", label: "Explainer" },
  ],
}

export const experiences: Experience[] = [
  {
    company: "Push Chain (prev. Push Protocol)",
    companyUrl: "https://x.com/PushChain",
    role: "Growth Marketing Lead",
    duration: "Feb. 2024 – Present",
    location: "Dubai (Remote)",
    achievements: [
      { text: "Directed 35+ marketing campaigns. One of which, grew protocol users by 160% (adding 33,000 new users in one month). Growing staking revenue by $76,000 in 7 days." },
      {
        text: "Co-conceptualized and executed reputation-based points programs, that accelerated Push Chain’s Mainnet journey- onboarding 50,000+ Push Chain users, 12 Million Testnet Txns.",
        links: [{ text: "points programs", url: "https://portal.push.org/" }],
      },
      { text: "Led co-marketing initiatives with 10+ Tier A partners (SpaceID, QuickSwap, and others), expanding ecosystem reach." },
      { text: "Designed and optimized an acquisition funnel for Push’s NFT-gated Group Chat, achieving 87% conversion of VIP users within 3 hours of launch." },
      { text: "Authored 15+ research pieces, product case studies, and ecosystem blogs to establish Push as a leader in Omni chain tech and Web3 communications." },
      { text: "Managed inorganic activations, KOL onboarding and investor communications." },
      { 
        text: "Contributed to the ecosystem growth with developer onboarding initiatives and hackathons. One of which funneled 30+ projects to build full-time on Push Chain.",
        links:[{text:"hackathons", url:"https://dorahacks.io/hackathon/pushchain-gud/winner"}],
      },
    ]   
  },
  {
    company: "Doge Capital",
    companyUrl: "https://x.com/dogecapitalhq",
    role: "Product Manager",
    duration: "May. 2023 – Nov. 2023",
    location: "Dubai (Remote)",
    achievements: [
      {
        text: " Led 10-member team across design, dev, and marketing to launch 'Wardrobe.live'- Solana's first NFT traits marketplace and NFT customization platform - from 0 to launch in 5 months.",
        // links: [{ text: "Wardrobe.live", url: "https://wardrobe.com" }],
      },
      {
        text: "Represented Wardrobe.live on the main stage at Solana Hacker House- Mumbai '23, securing multiple partnerships and a 45% growth in first-time transactions.",
        // links: [{ text: "Solana Hacker House Mumbai '23", url: "https://youtube.com" }],
      },
      { text: "Designed product pitch deck, onboarded 7+ NFT collections(incl. Doge Capital, MMCC and Gruuvies) within the first month post-launch." },
    ],
  },
  {
    company: "Alchemy",
    companyUrl: "https://x.com/Alchemy",
    role: "Analyst",
    duration: "Nov. 2022 – Oct. 2024",
    location: "San Francisco (Remote)",
    achievements: [
      {
        text: "Authored technical guides on Solana Programming Library, Rollups, Modular Blockchains, and Subgraphs, averaging 50,000 monthly views.",
        links: [{ text: "Authored technical guides", url: "https://www.alchemy.com/author/sidharth-kumthekar" }],
      },
      {
        text: "Researched and published short-form insights on 100+ Web3 DApps and tools for Alchemy DappStore - helping scale the world's largest blockchain tools directory.",
        links: [{ text: "world's largest blockchain tools directory", url: "https://www.alchemy.com/dapps" }],
      },
    ],
  },
  {
    company: "Reblue Ventures",
    companyUrl: "https://www.reblueventures.com/",
    role: "Gen.AI Backend Developer Intern",
    duration: "Nov.2023 – Feb 2024",
    location: "India, Onsite",
    achievements: [
      {
        text: "Designed and implemented a serverless Retrieval-Augmented Generation (RAG) workflow to process 400+ corporate sustainability reports, enabling complex graph + text extraction, reasoning, achieving 86% accuracy.",
        links: [{ text: "serverless Retrieval-Augmented Generation (RAG) workflow", url: "https://www.reblueventures.com/SustainSwift" }],
      },
    ],
    tech: "Python, Google Cloud Suite, Google Gemini, Text-Bison, Cloud Functions, Langchain, SQL.",
  },

  {
    company: "DotNames Domains",
    companyUrl: "https://x.com/dotnamesdomains",
    role: "BD",
    duration: "Nov.2023 – Jan 2024",
    location: "Remote",
    achievements: [
      {
        text: "Onboarded 26+ ecosystem projects from leading networks, including Taiko zkEVM, Sei , Mantle and Zetachain expanding DotNames’ multichain domain support",
        
      },
      {
        text: "Drove key growth outcomes, supporting  1 million domain mints and generating $100k+ in revenue during the 3-month period",
        
      },
    ],
  },

  {
    company: "Vitto.cc",
    companyUrl: "https://x.com/VittoStack",
    role: "Technical Content Lead",
    duration: "Oct 2022 – Jan 2023",
    location: "Italy, Remote",
    achievements: [
      {
        text: "Authored a technical guide on Polkadot that generated 70K+ views in one week and earned a Quote Tweet from Gavin Wood, Polkadot Founder.",
        links:[{text:"Quote Tweet",url:"https://x.com/gavofyork/status/1596435112047960065?s=20"}]
      },
      {
        text: "Planned and executed the content calendar for newsletters and developer guides focused on Web3 infrastructure and tooling.",
        
      },
    ],
  },
]

export const contact: Contact = {
  Email: { value: "kumthekarsid@gmail.com", url: "mailto:kumthekarsid@gmail.com" },
  X: { value: "@sidisgame", url: "https://x.com/sidisgame" },
  Telegram: { value: "@sidisgame", url: "https://t.me/sidisgame" },
  LinkedIn: { value: "Sidharth Kumthekar", url: "https://www.linkedin.com/in/sidharth-kumthekar04r-70772b1a7/" },
}

// ---------- Assembled dot info (used by SpinningCoilScene) ----------

export const dotInfo = {
  github: { title: "GitHub Activity", type: "github" as const, content: null },
  aboutMe: aboutMe,
  sideQuests: { title: "Side Quests", type: "sideQuests" as const, content: sideQuests },
  growthJams: { title: "Growth Playbooks", type: "growthJams" as const, content: growthJams },
  writing: { title: "Technical Writing", type: "writing" as const, content: writing },
  experience: { title: "Experience", type: "experience" as const, content: experiences },
  contact: { title: "Contact", type: "contact" as const, content: contact },
}
