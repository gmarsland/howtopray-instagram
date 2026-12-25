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
  },
  // "doors" are shown in place of a list too long for a phone: [address in the shop, words].
  shirts: {
    name: 'Buy two. The third is free.', kicker: 'Open now, for a short time',
    words: 'One for him. One for her. One for the small one who wants to match. On the back is a big code: whoever stands behind you can scan it and find a prayer. Any three.',
    picture: '/lp/shirts.jpg', alt: 'The backs of three T-shirts, two navy and one pink, each with a line and a big code. The printer’s own preview of each piece.',
    share: 'For the family that always turns up together: buy two T-shirts, the third is free.',
    doors: [['/?cat=t-shirts#shop-all', 'All the T-shirts'], ['/?for=women&cat=t-shirts#shop-all', 'T-shirts for her'], ['/?for=kids&cat=t-shirts#shop-all', 'T-shirts for the small one']],
    pieces: ['b0e040b2-e038-4c4e-9f4c-421278069c7f', '29e31494-6df5-4f5d-abc1-680417c287ae', '3adf4af7-48a7-4f46-825c-702ce753c0b7', '2ac42af4-5169-4124-8ca5-e66c3e964148', '62822f81-3711-4006-9c97-481aabd11945', '32bd6ba6-e6f4-4d20-8a24-7967cb27ea6c', '73859d3d-b746-458f-9c0e-47e2ad4e4cb8', '8ca42700-cca5-449b-8d6e-eebdc030ee72', 'e7884801-3958-4011-8206-c0ef9bd0ee35', '908492d2-6624-4604-9612-01fa049e4a10', 'ae4f2e72-fa62-4dde-a761-3d5cad915fe0', 'c4a2ca67-b2bc-4cc9-9043-95335b058ca0', 'b710ed0e-ff5d-40e1-ade0-3199b953291e', 'c2151219-e9ae-4a76-8f2e-1ed2d4d9cfc4', '41120078-b934-43a8-a252-610c0279636e', '147fb36b-ba5f-40d8-a420-9bb86cf91fc2', '80b45ae1-219a-4f12-bebb-35fa8fbcb00b', '7b7f92a6-ff05-4426-8cc7-cd54c755b082', '7a3eb632-7f04-4d32-85bc-45916bc00c1f', 'e96cfc9c-478e-4c71-8664-f77da3833bfb', '01641ac0-795d-4912-bc04-f4d409b03ba7', 'bd2d5869-d4ef-4c23-83a0-3f4babeae920', 'e6854e0d-eff8-4745-91a6-81ec2c93f988', 'cdaa4e21-d2fb-4eb7-ae0a-9f344baa2fd0', 'b16642ca-105d-459b-b1c2-841996232f3e', 'f9ef6ed3-bc8b-49f5-869b-87751f9d6c44', '7de2d774-b2f2-40d1-985c-8b2bb6ac6364', 'c5adf35b-254a-42a1-9395-1f136ca75ce1', 'd83da8f8-9785-4076-a946-5ac93374667e', '7bc17a04-d68f-4532-8b42-683439939448', '0fa344a7-88a1-40a4-b50f-5d37e66598a6', 'cd431a08-f786-4df0-a0cf-5b2bf4986392', '3f46d6be-4cc4-4a9c-8838-95c3b9bbee81', '5c2fe38f-1352-424e-abe7-9ccf17c8cc37', 'c61af017-36e8-4eae-afe6-a92c234b9cb7', '778b892c-4614-44b9-860b-05cf998a83cc', '03028e8f-a4d5-427d-adb3-ea8cef34da87', '7737508d-ad69-40c2-b191-7c431780fa5e', '179ef2ef-e0dc-4b39-8d8f-5d17caa323c9', '99767747-406f-4f55-a4d8-1936abb50de6', '579a683b-f56c-4ae4-ac79-f793a7fd9d0c']
  },
  there: {
    name: 'Buy two. The third is free.', kicker: 'Open now, for a short time',
    words: 'Five things that were really there. A cushion for the one in the storm. A mat for the one coming home. A bowl for the one under the table. Any three.',
    picture: '/lp/there.jpg', alt: 'A navy cushion with a boat in a storm, a navy bowl for a dog, and a striped navy and cream rug, each with a Bible verse. Drawn by computer code.',
    share: 'For the friend whose dog eats better than they do: buy two, the third is free.',
    pieces: ['7648686c-63eb-4c52-82eb-31afaac47e24', '90537801-ba6e-485d-820a-4a13a161b6d2', 'bc317241-56fa-43a4-ae35-8bf9f5970db0', '457b8b83-dcde-4e8c-9da2-17b68396c8c4', '9fa83e0a-7371-4255-8fe0-44568b89d91c']
  },
  warm: {
    name: 'Buy two. The third is free.', kicker: 'Open now, for a short time',
    words: 'One for you, of course. One for the one who borrows yours. One for the one who is always cold. Hoodies and jumpers: any three.',
    picture: '/lp/warm.jpg', alt: 'The backs of a navy hoodie, a pink hoodie and a cream jumper, each with a line and a big code. The printer’s own preview of each piece.',
    share: 'For the person who still has your hoodie: buy two, the third is free.',
    doors: [['/?cat=hoodies#shop-all', 'Hoodies'], ['/?cat=jumpers#shop-all', 'Jumpers'], ['/?for=kids&cat=hoodies#shop-all', 'Hoodies for the small one']],
    pieces: ['f030d722-48b9-4661-bfd9-cc2d1e4bbca5', 'b6626565-ed81-4e06-803b-ef2f6f0fa090', '3d589fa8-2140-490f-b3e7-69f534d14cb5', '5de10556-7bd1-46b7-8590-69bb80974fe5', '9acee5a2-b9c8-46b1-b51e-f9e68c7d0cca', '565923aa-089e-4422-983f-9fcab0363530', '174b462a-aab6-400e-999c-e12acd60c331', '537af325-dba7-49f3-acf6-49eda28f9433', 'ec773e79-7916-4c37-b6e3-6e540fafc8b2', '9d83c039-779a-493a-91f2-8b773689f8c7', '17d90c0e-2148-4396-bdae-b62458f809dc', 'bc13a36e-0ad9-41ec-ba3e-97809aeca5a4', 'd5ee25ec-8858-49a9-9149-08422e2bba69', 'a56b9241-6a15-4e19-af9b-0030d515df44', 'a04d9c94-ca5e-47d9-8f69-a8a70714c0f8', '8c10617f-fe8b-40c3-a192-4d2fcf4974b0', '5579d1fe-df49-48fd-afcc-a234f98aed68', '9615f812-6df2-41cf-a7dd-87660bc4a9d4', 'd2e913c9-737f-4663-af33-695bbed942b1', 'b5490194-5a91-4e35-8d2d-58da0358b95f', '3024a598-3ab1-44c1-86a3-86c0d769e08f', 'ece9b8df-7c86-48c8-b73f-c1f848143a6e', '804e06d7-3717-4d41-b647-4cfa4574c5fd', '0bd863c6-365a-463c-a640-faf3b5467760', '4ce76e8d-e269-42f8-9478-d141fef6e7c6', '964a39b1-1f0b-491f-92b4-25c4aeb8b010', '3f5bd42f-8abe-47a1-ad6f-0ed7c7d34951', 'f76a0530-5364-46e3-a9ba-b12cfac229ca', 'ee0fb97c-547b-40d8-9ccd-733af4581797', '5a9e0859-0a6b-4465-990b-9124ea6e5b1d', 'abc75793-7d06-44c7-9fa3-30afea72b149', '2e367536-302d-42a9-9373-2d8f83fa53d9', 'dcea5441-402f-4eba-ac32-cbe6e50d0845', 'a9d0fe67-362e-4f67-b858-e1246957cfa8', 'b4767b0a-d3b4-4b01-84f7-2f329121ba34', '92e7c4fa-ac5e-4f60-8b02-0a8f93dd170f', '2234ce09-18c2-4600-afd1-0392018c3d21', 'b2dafe83-d234-4049-bddb-f7c0dabc7db9', '3ce8d6a8-8312-4f50-84d1-ef5c976b45c8', 'f62f0a6e-ca65-41f1-be81-f4e83b855fc4']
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
