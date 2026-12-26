// Does this video show the food or the place itself? Reads the caption and TikTok's own description of the picture.
const STUNT=/prank|giveaway|free (?:meal|food)|homeless|\bdice\b|challenge|most expensive|hiring|vacanc|arrest|robbed|stole[n]?\b|\bmice\b|\brats?\b|hygiene rating|food poisoning|\bskit\b|comedy|\bootd\b|outfit|strangers|celebrit|\bvs\b|versus|salt ?bae|gordon ramsay|\bowner\b|founder|\bceo\b|director|millionaire|billionaire|\brecipe\b|homemade|home ?made|copycat|cook with me|at home|day in (?:my|the) life|apartment|marathon|protest/i;
const DISH=/food|dish|plate|platter|bowl|tray|burger|sandwich|wrap|shawarma|kebab|chicken|wings|steak|meat|rib|fries|chips|pizza|pasta|noodle|ramen|sushi|rice|curry|naan|roll|taco|dumpling|egg|pancake|waffle|croissant|pastr|bagel|beigel|bread|bun|cake|cookie|brownie|tart|crumble|doughnut|donut|dessert|ice cream|gelato|chocolate|matcha|coffee|latte|\btea\b|drink|strawberr|pistachio|cheese|salad|seafood|fish|prawn|lobster|oyster|brunch|breakfast/gi;
const VENUE=/restaurant|caf[eé]|bakery|storefront|shop ?front|counter|menu|interior|dining|table|queue|kitchen|market|terrace|stall/gi;
const REVIEW=/review|tried|trying|\btry\b|must|best|favou?rite|\d ?\/ ?10|worth|hype|\border(?:ed)?\b|menu|£ ?\d|delicious|spot|viral|gem/gi;
const some=(t,r,n)=>Math.min(n,new Set((t.match(r)||[]).map(x=>x.toLowerCase())).size);
export function showcase(caption='',picture=''){
 const all=caption+' '+picture;let s=some(caption,DISH,2)+some(caption,REVIEW,2);if(picture)s+=some(picture,DISH,3)+some(picture,VENUE,1);
 if(STUNT.test(all))s-=6;return s}
// Is this video really about this London place? A hashtag alone is not enough, and neither is a branch in another city.
const ELSEWHERE=/dallas|toronto|ontario|new york|\bnyc\b|los angeles|dubai mall|paris|manchester|birmingham|leeds|glasgow|edinburgh|liverpool|cardiff|bristol|leicester(?! sq)|melbourne|sydney|singapore|tokyo|\bseoul\b|\bcanada\b(?! to)|\btexas\b|\bmiami\b|chicago|\bkorea\b/i;
const tight=s=>s.toLowerCase().normalize('NFKD').replace(/&/g,'and').replace(/\b(the|london)\b/g,'').replace(/[^a-z0-9]/g,'');
const CORE=/ (?:Doughnuts|Waffle|Gelato|Ice Cream|Dessert Club|Cakes)$/;
export function about(name,caption='',picture='',creator=''){
 const all=caption+' '+picture+' '+creator;if(!/london|\b(?:E|N|NW|SE|SW|W|EC|WC)\d{1,2}[A-Z]?\s?\d[A-Z]{2}\b|soho|chinatown|covent garden|mayfair|shoreditch|hackney|notting hill|camden|borough market|marylebone/i.test(all)||ELSEWHERE.test(all))return false;
 const k=tight(name.replace(CORE,'')),t=(caption+' | '+picture).replace(/#\S+/g,' ').replace(/st\.? john'?s? wood/gi,' ');return tight(creator).includes(k)||tight(t).includes(k)}
