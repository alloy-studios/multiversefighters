/* =======================================================================
   WORDS — the four guest paths.
   ======================================================================= */
PATHS.gojo={hero:'gojo',kicker:'LIMITED TIME',title:'THE STRONGEST, VISITING',chord:[98,146.8,196,246.9],
  blurb:'A stranger in a blindfold walks out of the rain and starts picking fights. Four of them. He does not seem worried.',
  intro:[['narr','A stranger in a blindfold walked out of the rain.','gojoArrive'],['gojo','Everyone here is a silhouette. Huh. Even me.','gojoArrive'],
    ['gojo','Well, I\'m here now. Let\'s see who\'s strong.','l']],
  fights:[
   {op:'bolt',stage:'storm',pre:[['bolt','Nice blindfold. Can you even see me?'],['gojo','I see everything. Honestly, it\'s a lot.']],win:[['gojo','You hit hard. Just not hard enough.']]},
   {op:'vex',stage:'bamboo',pre:[['vex','Nobody sees me coming.','e'],['gojo','I saw you three trees ago.']]},
   {op:'goliath',stage:'forge',pre:[['goliath','Stand still.','l'],['gojo','Sure. You still won\'t reach me.']],win:[['goliath','...I never touched you.'],['gojo','Nobody does.']]},
   {op:'grim',stage:'grave',pre:[['grim','No one gets past me.'],['gojo','Good thing I\'m not no one.','l']]},
  ],
  end:[['gojo','Not bad, shadows. Not bad at all.'],['gojo','I should get back before anyone notices I left.'],['gojo','Maybe I\'ll drop by again.','l']]};
PATHS.goku={hero:'goku',kicker:'LIMITED TIME',title:'A GOOD FIGHT',chord:[110,164.8,220,277.2],
  blurb:'Something falls out of the sky: a man with wild hair who is looking for strong opponents and having the time of his life.',
  intro:[['narr','Something fell out of the sky over the monastery.','gokuArrive'],['goku','Whoa. Everybody here\'s a shadow. That\'s kinda cool.','gokuArrive'],
    ['goku','I heard there are strong fighters around here. I\'m getting excited!','l']],
  fights:[
   {op:'sol',stage:'monastery',pre:[['sol','You train here too?'],['goku','Nope, just passing through. Wanna spar?']],win:[['sol','You did not block once.'],['goku','Didn\'t need to. My body moved on its own.']]},
   {op:'bolt',stage:'storm',pre:[['bolt','Heard you dodge everything. Dodge this.','l'],['goku','Ha! You\'re fast. Let\'s go!']]},
   {op:'goliath',stage:'forge',pre:[['goliath','Small.','l'],['goku','The big guys are always the most fun.']],win:[['goliath','...You smiled the whole time.'],['goku','Well, yeah! That was great!']]},
   {op:'grim',stage:'grave',pre:[['grim','None pass the last gate.'],['goku','I\'ve been dead before. It\'s really not that bad.','l']]},
  ],
  end:[['goku','Man, that was fun! You shadows are pretty strong.'],['goku','I should get back before someone yells at me for skipping training.'],['goku','Let\'s fight again sometime!','l']]};
PATHS.yuji={hero:'yuji',kicker:'LIMITED TIME',title:'A PROPER DEATH',chord:[87.3,130.8,174.6,220],
  blurb:'A kid with a hood under his collar walks into a world of shadows, looking for the thing that keeps making them. He does not plan to let anyone die badly on the way.',
  intro:[['narr','A boy walked out of the dust where the sun never sets.','yujiArrive'],['yuji','Okay. Weird place. Weird people. Same deal, though.','yujiArrive'],
    ['yuji','Whatever\'s going on here, I\'ll punch it until it stops.','l']],
  fights:[
   {op:'ashen',stage:'dusk',pre:[['ashen','You smell of something that should be dead.'],['yuji','Yeah, I get that a lot.','l']],win:[['ashen','...You hit like two people.'],['yuji','Kind of the point.']]},
   {op:'morrow',stage:'marsh',pre:[['morrow','Curses? Child, I invented curses.','l'],['yuji','Great. Then you know how this ends.']]},
   {op:'vex',stage:'bamboo',pre:[['vex','You will not see me coming.','e'],['yuji','I don\'t need to see you. I just need to hit you once.']]},
   {op:'grim',stage:'grave',pre:[['grim','Every soul comes to my gate.'],['yuji','Sure. Just not today, and not alone.','l']],win:[['grim','You fight for the dead?'],['yuji','I fight so they get a proper one.']]},
  ],
  end:[['yuji','That\'s four. Nobody hurt who didn\'t start it.'],['yuji','I should probably get back before my teacher notices.'],['yuji','He definitely already noticed.','l']]};
PATHS.naruto={hero:'naruto',kicker:'LIMITED TIME',title:'THE LONG WAY ROUND',chord:[98,123.5,146.8,196],
  blurb:'A loud kid in a headband shows up in a puff of smoke, takes one look at a world of shadows, and decides to make friends with all of it. The hard way.',
  intro:[['narr','Something went off in the bamboo with a bang and a lot of smoke.','narutoArrive'],['naruto','Whoa! Everybody here is all dark and serious.','narutoArrive'],
    ['naruto','That\'s fine. I\'ll beat every one of you, and then we\'ll be friends.','l']],
  fights:[
   {op:'vex',stage:'bamboo',pre:[['vex','A ninja who announces himself. Bold.','e'],['naruto','Yeah! Hiding is boring!']],win:[['vex','...You never stopped getting up.'],['naruto','Nope. Never do.']]},
   {op:'rin',stage:'blossom',pre:[['rin','Get out of my petals.','l'],['naruto','Not till I win!']]},
   {op:'bolt',stage:'storm',pre:[['bolt','Heard you never quit. Let\'s test that.'],['naruto','Finally, somebody fun!','l']],win:[['bolt','You\'re as stubborn as me.'],['naruto','More!']]},
   {op:'goliath',stage:'forge',pre:[['goliath','Go home, boy.','l'],['naruto','Make me!']],win:[['goliath','...How many of you were there?'],['naruto','Enough!']]},
  ],
  end:[['naruto','Four for four! See? Told you.'],['naruto','You guys are tough. I like that.'],['naruto','Next time I\'m bringing ramen.','l']]};