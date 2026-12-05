/** A site whose herd lists its paddocks as one string instead of an array (plan 016). */
export default {
  name: "Malformed herd",
  description: "Test fixture (plan 016).",
  zone: 7.5,
  widthFt: 50,
  lengthFt: 50,
  paddocks: [{ id: "a", x: 0, y: 0, widthFt: 50, lengthFt: 50 }],
  herds: [{ animalId: "cattle", paddocks: "a", daysPerPaddock: 3 }],
  plantings: [{ plantId: "pawpaw", x: 10, y: 10 }],
};
