let gridSize = 28;
let cellSize = 14;
let gx = (750 - 28 * 14) / 2; // centred horizontally (179)
let gy = 22;

let digit = [
  [6, 4, 22, 4],
  [6, 4, 6, 13],
  [6, 13, 19, 13],
  [19, 13, 22, 17],
  [22, 17, 20, 23],
  [20, 23, 15, 25],
  [15, 25, 7, 23],
  [7, 23, 5, 21]
];

let showNumbers;
let normalizeNumbers;

function setup() {
  createCanvas(750, 500);
  pixelDensity(1);

  showNumbers = createCheckbox(" Display pixel values", false);
  showNumbers.position(gx, 438);
  showNumbers.style("color", "#ffffff");
  showNumbers.style("font-size", "16px");
  showNumbers.style("font-family", "Arial");

  normalizeNumbers = createCheckbox(" Normalise pixel values (0–1)", false);
  normalizeNumbers.position(gx, 464);
  normalizeNumbers.style("color", "#ffffff");
  normalizeNumbers.style("font-size", "16px");
  normalizeNumbers.style("font-family", "Arial");
}

function draw() {
  background(0);

  let displayNumbers = showNumbers.checked();
  let normalise = normalizeNumbers.checked();

  // Draw 28 x 28 pixel grid
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      let value = pixelValue(x + 0.5, y + 0.5);

      let px = gx + x * cellSize;
      let py = gy + y * cellSize;

      if (displayNumbers) {
        // White cells with black numerical values
        fill(255);
        stroke(180);
        strokeWeight(0.6);
        rect(px, py, cellSize, cellSize);

        let displayValue = normalise ? formatNormalised(value) : value;

        fill(0);
        noStroke();
        textAlign(CENTER, CENTER);
        textSize(9);
        text(displayValue, px + cellSize / 2, py + cellSize / 2);
      } else {
        // Original grayscale image
        fill(value);
        stroke(45);
        strokeWeight(0.6);
        rect(px, py, cellSize, cellSize);
      }
    }
  }

  // Grid border
  noFill();
  stroke(180);
  strokeWeight(1);
  rect(gx, gy, gridSize * cellSize, gridSize * cellSize);

  // Fixed preview square on the left (always drawn, filled on hover)
  let boxX = 20;
  let boxY = gy + 34;
  let boxSize = 100;

  noFill();
  stroke(90);
  strokeWeight(1);
  rect(boxX, boxY, boxSize, boxSize);

  // Hover
  let mx = floor((mouseX - gx) / cellSize);
  let my = floor((mouseY - gy) / cellSize);
  let inside = mx >= 0 && mx < gridSize && my >= 0 && my < gridSize;

  if (inside) {
    cursor(HAND); // pointer cursor over the image

    let value = pixelValue(mx + 0.5, my + 0.5);
    let hoverValue = normalise ? formatNormalised(value) : value;

    // Highlight the hovered cell in the grid
    noFill();
    stroke(255, 10, 70);
    strokeWeight(2);
    rect(gx + mx * cellSize, gy + my * cellSize, cellSize, cellSize);

    // Pixel coordinate
    fill(255);
    noStroke();
    textAlign(LEFT, CENTER);
    textSize(25);
    text(`Pixel: (${mx}, ${my})`, boxX, gy + 14);

    // Preview square with the pixel's colour and value
    fill(value);
    stroke(255, 10, 70);
    strokeWeight(2);
    rect(boxX, boxY, boxSize, boxSize);

    fill(value > 128 ? 0 : 255);
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(34);
    text(hoverValue, boxX + boxSize / 2, boxY + boxSize / 2);
  } else {
    cursor(ARROW); // restore the cursor outside the image
  }
}

// Normalised value with no trailing zeros: 0.60 -> 0.6, 1.00 -> 1, 0.00 -> 0
function formatNormalised(value) {
  return parseFloat((value / 255).toFixed(2)).toString();
}

// Return grayscale intensity: 0 = black, 255 = white
function pixelValue(x, y) {
  let coverage = 0;
  let samples = 5;

  for (let sy = 0; sy < samples; sy++) {
    for (let sx = 0; sx < samples; sx++) {
      let px = x + (sx + 0.5) / samples - 0.5;
      let py = y + (sy + 0.5) / samples - 0.5;

      if (insideDigit(px, py)) {
        coverage++;
      }
    }
  }

  return round(255 * coverage / (samples * samples));
}

// Check whether a point lies close to one of the digit's line segments
function insideDigit(x, y) {
  let thickness = 1.7;

  for (let segment of digit) {
    let d = pointSegmentDistance(
      x, y,
      segment[0], segment[1],
      segment[2], segment[3]
    );

    if (d < thickness) return true;
  }

  return false;
}

function pointSegmentDistance(px, py, x1, y1, x2, y2) {
  let dx = x2 - x1;
  let dy = y2 - y1;

  let t = ((px - x1) * dx + (py - y1) * dy) /
          (dx * dx + dy * dy);

  t = constrain(t, 0, 1);

  let closestX = x1 + t * dx;
  let closestY = y1 + t * dy;

  return dist(px, py, closestX, closestY);
}