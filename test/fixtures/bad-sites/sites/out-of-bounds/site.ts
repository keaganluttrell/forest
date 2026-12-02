/** A site with a planting outside its bounds. */
export default {
  name: "Out of bounds",
  description: "Test fixture (plan 005).",
  zone: 7.5,
  widthFt: 50,
  lengthFt: 50,
  plantings: [{ plantId: "elderberry", x: -1, y: 10 }],
};
