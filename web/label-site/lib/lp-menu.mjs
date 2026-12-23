// What the feature place can show. The times and the codes are NOT here: they are in the server's private settings (SHOP_OFFERS).
// An offer: "Buy two, the third is free". At the checkout this is 34 percent off these pieces when three or more are in the bag.
export const MENU = {
  hands: {
    name: 'Buy two. The third is free.', kicker: 'Open now, for a short time',
    words: 'A mug for the one who is sick. A journal for the one who is praying. Socks for the one who walked the hospital corridors. Mix them as you like: any three.',
    picture: '/lp/hands.jpg', alt: 'A white mug that says Jesus is the healer, a navy prayer journal, and a pair of navy socks with gold stripes. Drawn by computer code.',
    share: 'For the one who walked the hospital corridors: buy two, the third is free.',
    pieces: ['c2dcc5f6-e93e-47fe-b612-346348a4e91c', '78b73b63-64ec-4fc3-af1d-05d237d92ecf', '9ffd4ccf-e20c-4681-9178-4508f81dbabd', 'bcfd5f8b-babb-4a0c-83bd-bfe578daf464']
  },
  walls: {
    name: 'Buy two. The third is free.', kicker: 'Open now, for a short time',
    words: 'A poster for the wall beside the bed. One for the kitchen, where you pray. One for the friend next door. Four verses to choose from: any three.',
    picture: '/lp/walls.jpg', alt: 'Three posters with Bible verses, two navy and one cream, with gold details. Drawn by computer code.',
    share: 'A verse for the wall beside the bed: buy two, the third is free.',
    pieces: ['db49f44f-3807-4a75-a4dd-7b0135a0a3a9', '78381475-1bb6-4c2b-9048-d333a666d8f4', 'b3c3ea89-e257-4317-814a-a7a96ad6101e', '90f15543-f186-4ce5-808f-7d27ea68a63c']
  },
  puzzles: {
    name: 'Buy two. The third is free.', kicker: 'Open now, for a short time',
    words: 'One for a hospital table. One for the friend who feels far away. One for a long weekend at your own table. Seven puzzles to choose from: any three.',
    picture: '/lp/puzzles.jpg', alt: 'Three jigsaw puzzles: words made of small lights, a flock of sheep at night, and a map of where Jesus healed. Drawn by computer code.',
    share: 'For the friend who says every puzzle is too easy: buy two, the third is free.',
    pieces: ['07656da3-5cab-4438-b01f-d0afe1bfa7ed', '4d7d3f33-c642-4e4f-b55d-83d88fe6d3d7', 'ae9988e8-bc9f-41d0-a731-74cd7fe23f40', '4479b44c-3b5a-4d5a-86bd-8dfcc65e96d3', 'c88dce67-8562-48e8-9f2b-616acfee93f7', '1050da79-1e83-44f8-bf5c-1cb3de20ffc1', 'abddd672-27a2-480b-80b4-ad03993e05c5']
  }
};
// One piece a week at its normal price, while no offer is open. They change on Mondays at midnight in Sydney summer time, in this order, and then begin again.
export const FIRST_WEEK = '2026-12-27T13:00Z';
export const FEATURES = [
  { id: '07656da3-5cab-4438-b01f-d0afe1bfa7ed', picture: '/lp/last-piece.jpg', alt: 'A navy and gold jigsaw puzzle that says: Do not fear, for I am with you.',
    name: 'For the hours when nobody knows what to say.', words: 'One hundred large pieces, made for a hospital table. Pick one up and you see only lights. Put them together and the lights begin to say something. Along the foot, six short steps for praying for the person beside you.',
    share: 'A puzzle for a hospital table. The words come out of the dark as you build.' },
  { id: '78b73b63-64ec-4fc3-af1d-05d237d92ecf', picture: '/lp/journal.jpg', alt: 'A navy prayer journal with gold and cream lettering: What I asked. What He did.',
    name: 'What I asked. What He did.', words: 'Write down who you are praying for, and what you asked. Leave room on the page for what He did.',
    share: 'For the one who prays for everybody: a journal called What I asked. What He did.' },
  { id: '9fa83e0a-7371-4255-8fe0-44568b89d91c', picture: '/lp/sign.jpg', alt: 'A navy garden sign that says: Is someone sick? Knock. We will pray with you.',
    name: 'Who on your street is sick today?', words: 'Most people on your street will never walk into a church. They do walk past your house. Put this in the front garden, and they will know where to knock.',
    share: 'Would you put this sign in your front garden?' },
  { id: '7648686c-63eb-4c52-82eb-31afaac47e24', picture: '/lp/hem.jpg', alt: 'A plain navy blanket design with a gold band and a patterned fringe along its lower edge.',
    name: 'All the gold is at the edge.', words: 'A plain, dark knitted blanket, until you come to the hem. It is only a blanket. There is no power in the cloth. It is something to hold while you pray to Jesus.',
    share: 'A blanket for the person who is sick, with all the gold at the edge.' }
];
