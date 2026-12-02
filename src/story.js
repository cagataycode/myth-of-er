// The Myth of Er, Republic X 614b–621d, retold in plain English (not a quoted
// translation). Every beat is visible while scroll progress p is in [from, to];
// the Stephanus number points to the passage.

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
    text: "This is the story of Er, son of Armenius, a man of Pamphylia, who was killed in battle." },
  { from: 0.08, to: 0.117, cite: "614b",
    text: "Ten days later, when the dead were gathered up, his body alone had not decayed. On the twelfth day, lying on the funeral pyre, he came back to life, and told what he had seen." },

  { from: 0.135, to: 0.17, cite: "614c",
    text: "His soul had travelled with a great company to a strange place: two openings side by side in the earth, and two in the sky above them." },
  { from: 0.175, to: 0.212, cite: "614c",
    text: "Between them sat judges. The just were sent to the right and upward through the sky; the unjust to the left and downward, carrying the record of what they had done." },
  { from: 0.218, to: 0.255, cite: "614d–e",
    text: "Through the other two openings souls were coming back: from the earth, worn and covered in dust; from the sky, clean and shining." },
  { from: 0.26, to: 0.295, cite: "615a",
    text: "They camped in the meadow and told each other what they had seen. Every wrong had been paid back tenfold, over a journey of a thousand years." },

  { from: 0.305, to: 0.34, cite: "616b",
    text: "After seven days in the meadow they set out on foot. On the fourth day they saw a straight light, like a column, running through all of heaven and earth, most like a rainbow but brighter and purer. One more day's walk brought them to it." },
  { from: 0.345, to: 0.378, cite: "616b–c",
    text: "This light binds the heavens together, as the cables of a ship bind its hull. In the middle of it they saw the ends of those bonds, let down from heaven, and from them hangs the spindle of Necessity." },
  { from: 0.382, to: 0.41, cite: "616d–e",
    text: "Its shaft and hook are adamant. Its whorl is made of eight whorls, fitted one inside another like nested bowls. Seen from above, their rims form one continuous surface." },
  { from: 0.414, to: 0.445, cite: "616e–617a",
    text: "Each rim has its own width and colour. The outermost is spangled with stars; the seventh is the brightest; the eighth shines with the seventh's light; the third is whitest; the fourth is reddish." },
  { from: 0.449, to: 0.478, cite: "617a–b",
    text: "The whole spindle turns one way, while the seven inner circles turn slowly the other way. The eighth is swiftest; the seventh, sixth and fifth move together." },
  { from: 0.482, to: 0.505, cite: "617b",
    text: "It turns on the knees of Necessity. On each rim stands a Siren, carried round with it, singing a single note. Out of the eight notes comes one harmony." },
  { from: 0.509, to: 0.53, cite: "617c",
    text: "Round about, at equal distances, sit the three Fates on thrones, daughters of Necessity, robed in white: Lachesis sings of what was, Clotho of what is, Atropos of what will be." },
  { from: 0.534, to: 0.553, cite: "617c",
    text: "Clotho turns the outer rim with her right hand, Atropos the inner ones with her left, and Lachesis each in turn." },

  { from: 0.56, to: 0.583, cite: "617d",
    text: "The souls were led before Lachesis. A prophet took lots and patterns of lives from her knees, climbed a high platform, and spoke." },
  { from: 0.587, to: 0.612, cite: "617d–e",
    text: "“Souls of a day: here begins another round of mortal life. No guardian spirit will be given to you; you will choose your own. Virtue has no master. The blame belongs to the one who chooses. God is blameless.”" },
  { from: 0.616, to: 0.634, cite: "617e",
    text: "He threw the lots among them, and each took up the one that fell beside it. Only Er was not allowed to." },
  { from: 0.638, to: 0.656, cite: "618a",
    text: "Then he laid the patterns of lives on the ground before them, far more than there were souls: lives of animals and of every kind of human being." },
  { from: 0.66, to: 0.687, cite: "619b–c",
    text: "The soul with the first lot rushed to take the greatest tyranny without looking closely. Too late he saw it held the fate of devouring his own children. He had come from the sky, good by habit, without philosophy." },
  { from: 0.691, to: 0.716, cite: "620a–c",
    text: "Most chose by the habits of their former lives. Orpheus chose to be a swan; Thamyras, a nightingale; Ajax, a lion; Agamemnon, an eagle; Atalanta, an athlete's honours; Thersites, an ape." },
  { from: 0.72, to: 0.748, cite: "620c–d",
    text: "Odysseus had the last lot. Cured of ambition by the memory of his labours, he searched a long time for the life of a private man, found it lying neglected, and said he would have chosen it had he been first." },
  { from: 0.752, to: 0.773, cite: "620d–e",
    text: "Lachesis gave each the guardian it had chosen; Clotho sealed the choice; Atropos made it irreversible. Then they passed beneath the throne of Necessity." },

  { from: 0.785, to: 0.82, cite: "621a",
    text: "They marched through terrible, stifling heat to the Plain of Forgetfulness, bare of trees and of everything that grows. At evening they camped by the River of Unmindfulness, whose water no vessel can hold." },
  { from: 0.825, to: 0.86, cite: "621a",
    text: "Each had to drink a measure of it; those not saved by wisdom drank more. Whoever drank forgot everything." },
  { from: 0.87, to: 0.925, cite: "621b",
    text: "At midnight there was thunder and an earthquake, and suddenly they were carried up, this way and that, to their births, shooting like stars." },

  { from: 0.945, to: 0.97, cite: "621b",
    text: "Er was not allowed to drink. He could not say how he returned to his body, but at dawn he opened his eyes and found himself lying on the pyre." },
  { from: 0.975, to: 1.01, cite: "621c",
    text: "And so the story was saved, and not lost. It may save us too, if we trust it, and cross the river of forgetting well." },
];

export function chapterAt(p) {
  return CHAPTERS.find((c) => p >= c.from && p < c.to) ?? CHAPTERS.at(-1);
}
