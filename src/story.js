// The Myth of Er, Republic X 614b–621d. Every beat is visible while scroll
// progress p is in [from, to]. Text is quoted from Benjamin Jowett's translation
// (public domain); an ellipsis marks words left out, and each beat carries its
// Stephanus number. The closing card credits the translation.

export const SOURCE = {
  work: "Plato, Republic X 614b–621d",
  translation: "Translated by Benjamin Jowett (1871)",
  text: "Text: The Internet Classics Archive, classics.mit.edu",
};

export const CHAPTERS = [
  { id: "I", title: "The Pyre", from: 0.0, to: 0.125 },
  { id: "II", title: "The Meadow", from: 0.125, to: 0.3 },
  { id: "III", title: "The Spindle", from: 0.3, to: 0.555 },
  { id: "IV", title: "The Choice", from: 0.555, to: 0.775 },
  { id: "V", title: "Forgetting", from: 0.775, to: 0.935 },
  { id: "VI", title: "Waking", from: 0.935, to: 1.0 },
];

export const BEATS = [
  { from: 0.0, to: 0.035, kind: "title" },

  { from: 0.04, to: 0.075, cite: "614b",
    text: "Well, I said, I will tell you a tale … of a hero, Er the son of Armenius, a Pamphylian by birth. He was slain in battle," },
  { from: 0.08, to: 0.117, cite: "614b",
    text: "and ten days afterwards, when the bodies of the dead were taken up already in a state of corruption, his body was found unaffected by decay … And on the twelfth day, as he was lying on the funeral pile, he returned to life and told them what he had seen in the other world." },

  { from: 0.135, to: 0.17, cite: "614b–c",
    text: "He said that when his soul left the body he went on a journey with a great company, and that they came to a mysterious place at which there were two openings in the earth; they were near together, and over against them were two other openings in the heaven above." },
  { from: 0.175, to: 0.212, cite: "614c",
    text: "In the intermediate space there were judges seated, who commanded the just … to ascend by the heavenly way on the right hand; and in like manner the unjust were bidden by them to descend by the lower way on the left hand; these also bore the symbols of their deeds, but fastened on their backs." },
  { from: 0.218, to: 0.255, cite: "614c–d",
    text: "Then he beheld and saw on one side the souls departing at either opening of heaven and earth when sentence had been given on them; and at the two other openings other souls, some ascending out of the earth dusty and worn with travel, some descending out of heaven clean and bright." },
  { from: 0.26, to: 0.295, cite: "614e–615a",
    text: "And they went forth with gladness into the meadow, where they encamped as at a festival … He said that for every wrong which they had done to any one they suffered tenfold … the penalty being thus paid ten times in a thousand years." },

  { from: 0.305, to: 0.34, cite: "616b",
    text: "Now when the spirits which were in the meadow had tarried seven days, on the eighth they were obliged to proceed on their journey, and, on the fourth day after, … they came to a place where they could see from above a line of light, straight as a column, extending right through the whole heaven and through the earth, in colour resembling the rainbow, only brighter and purer;" },
  { from: 0.345, to: 0.378, cite: "616b–c",
    text: "another day's journey brought them to the place, and there, in the midst of the light, they saw the ends of the chains of heaven let down from above: for this light is the belt of heaven, and holds together the circle of the universe, like the under-girders of a trireme. From these ends is extended the spindle of Necessity, on which all the revolutions turn." },
  { from: 0.382, to: 0.41, cite: "616c–e",
    text: "The shaft and hook of this spindle are made of steel … there is one large hollow whorl which is quite scooped out, and into this is fitted another lesser one, and another, and another, and four others, making eight in all, like vessels which fit into one another; the whorls show their edges on the upper side," },
  { from: 0.414, to: 0.445, cite: "616e–617a",
    text: "The largest (of fixed stars) is spangled, and the seventh (or sun) is brightest; the eighth (or moon) coloured by the reflected light of the seventh … the third (Venus) has the whitest light; the fourth (Mars) is reddish; the sixth (Jupiter) is in whiteness second." },
  { from: 0.449, to: 0.478, cite: "617a–b",
    text: "Now the whole spindle has the same motion; but, as the whole revolves in one direction, the seven inner circles move slowly in the other, and of these the swiftest is the eighth; next in swiftness are the seventh, sixth, and fifth, which move together;" },
  { from: 0.482, to: 0.505, cite: "617b",
    text: "The spindle turns on the knees of Necessity; and on the upper surface of each circle is a siren, who goes round with them, hymning a single tone or note. The eight together form one harmony;" },
  { from: 0.509, to: 0.53, cite: "617b–c",
    text: "and round about, at equal intervals, there is another band, three in number, each sitting upon her throne: these are the Fates, daughters of Necessity, who are clothed in white robes and have chaplets upon their heads … Lachesis singing of the past, Clotho of the present, Atropos of the future;" },
  { from: 0.534, to: 0.553, cite: "617c",
    text: "Clotho from time to time assisting with a touch of her right hand the revolution of the outer circle … and Atropos with her left hand touching and guiding the inner ones, and Lachesis laying hold of either in turn, first with one hand and then with the other." },

  { from: 0.56, to: 0.583, cite: "617d",
    text: "When Er and the spirits arrived, their duty was to go at once to Lachesis; but first of all there came a prophet who arranged them in order; then he took from the knees of Lachesis lots and samples of lives, and having mounted a high pulpit, spoke as follows:" },
  { from: 0.587, to: 0.612, cite: "617d–e",
    text: "“Hear the word of Lachesis, the daughter of Necessity. Mortal souls, behold a new cycle of life and mortality. Your genius will not be allotted to you, but you choose your genius … Virtue is free … the responsibility is with the chooser — God is justified.”" },
  { from: 0.616, to: 0.634, cite: "617e",
    text: "When the Interpreter had thus spoken he scattered lots indifferently among them all, and each of them took up the lot which fell near him, all but Er himself (he was not allowed)," },
  { from: 0.638, to: 0.656, cite: "618a",
    text: "Then the Interpreter placed on the ground before them the samples of lives; and there were many more lives than the souls present, and they were of all sorts. There were lives of every animal and of man in every condition." },
  { from: 0.66, to: 0.687, cite: "619b–c",
    text: "He who had the first choice came forward and in a moment chose the greatest tyranny; … he had not thought out the whole matter before he chose, and did not at first sight perceive that he was fated, among other evils, to devour his own children … Now he was one of those who came from heaven … but his virtue was a matter of habit only, and he had no philosophy." },
  { from: 0.691, to: 0.716, cite: "620a–c",
    text: "There he saw the soul which had once been Orpheus choosing the life of a swan … the soul of Thamyras choosing the life of a nightingale … the soul of Ajax … the life of a lion … Agamemnon, who took the life of an eagle … Atalanta … seeing the great fame of an athlete … and far away among the last who chose, the soul of the jester Thersites was putting on the form of a monkey." },
  { from: 0.72, to: 0.748, cite: "620c–d",
    text: "There came also the soul of Odysseus having yet to make a choice, and his lot happened to be the last of them all. Now the recollection of former toils had disenchanted him of ambition, and he went about for a considerable time in search of the life of a private man who had no cares; … and when he saw it, he said that he would have done the same had his lot been first instead of last," },
  { from: 0.752, to: 0.773, cite: "620d–e",
    text: "they went in the order of their choice to Lachesis, who sent with them the genius whom they had severally chosen … this genius led the souls first to Clotho … and then … carried them to Atropos, who spun the threads and made them irreversible, whence without turning round they passed beneath the throne of Necessity;" },

  { from: 0.785, to: 0.82, cite: "621a",
    text: "and when they had all passed, they marched on in a scorching heat to the plain of Forgetfulness, which was a barren waste destitute of trees and verdure; and then towards evening they encamped by the river of Unmindfulness, whose water no vessel can hold;" },
  { from: 0.825, to: 0.86, cite: "621a",
    text: "of this they were all obliged to drink a certain quantity, and those who were not saved by wisdom drank more than was necessary; and each one as he drank forgot all things." },
  { from: 0.87, to: 0.925, cite: "621b",
    text: "Now after they had gone to rest, about the middle of the night there was a thunderstorm and earthquake, and then in an instant they were driven upwards in all manner of ways to their birth, like stars shooting." },

  { from: 0.942, to: 0.963, cite: "621b",
    text: "He himself was hindered from drinking the water. But in what manner or by what means he returned to the body he could not say; only, in the morning, awaking suddenly, he found himself lying on the pyre." },
  { from: 0.967, to: 0.986, cite: "621b–c",
    text: "And thus, Glaucon, the tale has been saved and has not perished, and will save us if we are obedient to the word spoken; and we shall pass safely over the river of Forgetfulness and our soul will not be defiled." },

  { from: 0.99, to: 1.01, kind: "credits" },
];

export function chapterAt(p) {
  return CHAPTERS.find((c) => p >= c.from && p < c.to) ?? CHAPTERS.at(-1);
}
