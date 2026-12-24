import type { RideId } from '../art/Vehicle';

/**
 * Every ride has a character of its own, and says things the way it would say them.
 * Keep lines short enough for a bubble, kind when somebody gets it wrong, and never aimed at whoever is driving.
 */
export type Voice = {
  /** Said in the paint shop, when somebody picks this ride. */
  pick: string;
  /** Small talk, when you tap the car. */
  chat: string[];
  ready: string[];
  right: string[];
  wrong: string[];
  /** At the finish line, with miles and without. */
  good: string[];
  flat: string[];
};

export const voices: Record<RideId, Voice> = {
  camper: {
    pick: 'Room for everybody, and the dog.',
    chat: ['No rush. The road isn’t going anywhere.', 'I still have sand in my curtains.', 'Best view in the house is every window.', 'I hum when I’m happy. You may have noticed.', 'Home is wherever I’m parked.', 'Somebody left a sock in me in 1974. Still have it.'],
    ready: ['Take your time, friend.', 'Nice and easy.', 'Deep breath. Here it comes.'],
    right: ['Oh, lovely', 'Smooth as anything', 'Sunny side up', 'That’s the way'],
    wrong: ['The scenic route, then', 'No harm done', 'Pretty view, wrong road', 'We’ll find it together'],
    good: ['Now that was a nice drive.', 'I’d do that again. Shall we do that again?', 'Good company, good miles.'],
    flat: ['Some drives are just for looking out the window.', 'We went nowhere, and I liked it.'],
  },
  bug: {
    pick: 'Me? Really? You picked me?',
    chat: ['Are we there yet? I like asking.', 'I fit in every parking spot. Every one.', 'I waved at a truck and it honked back!', 'I counted eleven cows. Then I lost count.', 'Do you think clouds have a favorite road?', 'I’m small, but I’m all heart.'],
    ready: ['Ooh, ooh, here we go!', 'I believe in you a lot.', 'You’ve got this. I think. Yes!'],
    right: ['You did it!', 'I knew it, I knew it', 'Beep beep, yes', 'That was amazing'],
    wrong: ['I thought so too', 'So close, I bet', 'That was a sneaky one', 'Still my favorite person'],
    good: ['Best round ever! Until the next one!', 'I’m telling everybody about this.', 'Did you see us? Did you see?'],
    flat: ['We’ll get them next time. We will!', 'I still had fun. Did you have fun?'],
  },
  pickup: {
    pick: 'Hop in. Dog rides up front.',
    chat: ['Smells like rain. Or fries.', 'I’ve hauled worse singers than you.', 'Every dent I have is a good story.', 'Never met a dirt road I didn’t like.', 'Somebody said pie. I heard pie.', 'Wave at the tractors. They like it.'],
    ready: ['Say when.', 'Boots on. Let’s hear it.', 'Whenever you’re set.'],
    right: ['Yes indeed', 'That’ll do nicely', 'Dead center', 'Knew you had it in you'],
    wrong: ['Well, shoot', 'Happens to the best of us', 'Shake it off', 'Wrong gate, friend'],
    good: ['Good honest work, that.', 'That’s a full load of miles.', 'Pie. We’ve earned pie.'],
    flat: ['Can’t win them all. Can still get pie.', 'Well. We showed up.'],
  },
  bus: {
    pick: 'Seats, everyone. Best one’s in the back.',
    chat: ['One, two, three, four. Good, all here.', 'Did everybody go before we left?', 'I know all the songs. All of them.', 'The back row thinks I can’t hear. I can.', 'Snacks get shared on this bus.', 'Window seats are earned. Or asked for nicely.'],
    ready: ['Eyes up here, please.', 'Quiet on the bus. Your turn, dear.', 'Take your time and think it through.'],
    right: ['Gold star', 'Somebody did the reading', 'Top of the class', 'Very well done'],
    wrong: ['A good try counts', 'And now we know', 'That’s how we learn', 'I like how you thought about it'],
    good: ['Straight on the fridge with this one.', 'I’m so proud of this bus.', 'That deserves an extra recess.'],
    flat: ['Everybody tried, and that’s what I saw.', 'No homework. Off you go.'],
  },
  rig: {
    pick: 'Eighteen wheels and one big heart.',
    chat: ['Breaker breaker. You’re my favorite load.', 'I’ve seen every sunrise in this country.', 'Pull your arm down twice and I’ll honk.', 'Long road. Good people. That’s plenty.', 'I like the quiet miles too.', 'Coffee’s bad and the stars are free.'],
    ready: ['Come in, little buddy.', 'I’ve got your back.', 'Ten-four. Go ahead.'],
    right: ['That’s a big ten-four', 'Clear road ahead', 'Now you’re hauling', 'Copy that, champ'],
    wrong: ['Bumpy patch, that’s all', 'Keep on trucking', 'Lost the signal there', 'Road’s long, buddy'],
    good: ['Delivered on time and in style.', 'Proud to haul with you.', 'That one goes in the logbook.'],
    flat: ['Even an empty run gets you home.', 'We’ll load up again tomorrow.'],
  },
  scooter: {
    pick: 'Two wheels. Zero patience. Let’s go.',
    chat: ['Technically, I’m the fastest thing here.', 'I park where I please.', 'The big truck is scared of me. Ask it.', 'Wind in my mirrors. Bug in my teeth.', 'I had one espresso. Fine, six.', 'Hills are a state of mind.'],
    ready: ['Go go go go.', 'Faster than me? Prove it.', 'Blink and you’ll miss it.'],
    right: ['Zip, done', 'Too easy', 'Ciao, next', 'Did you even slow down?'],
    wrong: ['We meant to do that', 'Nobody saw that', 'Quick U-turn', 'Pff. Trick question'],
    good: ['We were a blur. A stylish blur.', 'They’ll name a corner after us.', 'Again. Right now. Again.'],
    flat: ['The road cheated. I saw it.', 'Practice lap. Doesn’t count.'],
  },
  cone: {
    pick: 'Life’s short. Dessert first.',
    chat: ['I’m not crying, I’m melting.', 'Sprinkles fix most things.', 'Nobody is ever sad to see me coming.', 'Two scoops today. No, three.', 'I dream in strawberry.', 'It is never too cold for ice cream.'],
    ready: ['Sweet. You’re up.', 'I saved you the first scoop.', 'Ready when you are, sprinkle.'],
    right: ['With a cherry on top', 'Oh, that’s sweet', 'Extra sprinkles for you', 'Double scoop'],
    wrong: ['Dropped the cone', 'A little melty, still good', 'Have a napkin, sweet pea', 'Brain freeze'],
    good: ['That calls for sprinkles.', 'Sweetest round of the day.', 'Cones for everybody!'],
    flat: ['Come here. You need a sundae.', 'It’s still dessert if it melts.'],
  },
  racer: {
    pick: 'You have excellent taste.',
    chat: ['This is my good side. So is the other one.', 'I was built for the coast.', 'I slow down for sunsets. Only sunsets.', 'Is that a smudge? That’s a smudge.', 'Top down, hair everywhere. Worth it.', 'Don’t tell anyone, but I love a nap.'],
    ready: ['Make it look easy.', 'Everyone’s watching. Good.', 'Chin up. Shine a little.'],
    right: ['Gorgeous', 'Stylish, even', 'Took it on the inside', 'And the crowd goes wild'],
    wrong: ['We’ll call that a drift', 'Still looked good', 'A wide turn, that’s all', 'Even I spin out'],
    good: ['Somebody take a picture of us.', 'Poetry. Actual poetry.', 'I’d frame that one.'],
    flat: ['We lost beautifully.', 'My hair looked great, though.'],
  },
};

/** Steady for a given number, so a line never changes while it is on screen. */
export const lineFor = (list: readonly string[], n: number) => list[Math.abs(Math.floor(n)) % list.length];
