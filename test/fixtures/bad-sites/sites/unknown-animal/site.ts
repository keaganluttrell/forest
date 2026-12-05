/** A site with an unknown animal id and a paddock off the site. Only the id error should be reported (plan 016). */
export default {
  name: "Unknown animal",
  description: "Test fixture (plan 016).",
  zone: 7.5,
  widthFt: 50,
  lengthFt: 50,
  paddocks: [
    { id: "a", x: 0, y: 0, widthFt: 25, lengthFt: 50 },
    { id: "b", x: 25, y: 0, widthFt: 50, lengthFt: 50 },
  ],
  herds: [{ animalId: "unicorn", paddocks: ["a", "b"], daysPerPaddock: 3 }],
  plantings: [{ plantId: "elderberry", x: 10, y: 10 }],
};
