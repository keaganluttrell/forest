/** A site with an unknown plant id and an out-of-bounds planting. Only the id error should be reported. */
export default {
  name: "Unknown id",
  description: "Test fixture (plan 005).",
  zone: 7.5,
  widthFt: 50,
  lengthFt: 50,
  plantings: [
    { plantId: "not-a-plant", x: 10, y: 10 },
    { plantId: "elderberry", x: -1, y: 10 },
  ],
};
