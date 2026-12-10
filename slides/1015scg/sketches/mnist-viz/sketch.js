let gridSize = 28;
let cellSize = 14;
let gridW = gridSize * cellSize;      // 392
let gx = (750 - gridW) / 2;           // centred horizontally (179)
let gy = 22;

// Small image on the left
let thumbSize = 70;
let thumbX = 40;
let thumbY = 140;

// Preview square on the right
let boxSize = 100;
let boxX = gx + gridW + ((750 - (gx + gridW)) - boxSize) / 2;
let boxY = gy + 34;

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

let values = [];      // cached 28 x 28 pixel values
let thumb;
let showNumbers;
let normalizeNumbers;
let toggleButton;
let gridVisible = false;

function setup() {
  createCanvas(750, 500);
  pixelDensity(1);

  // Compute all pixel values once
  for (let y = 0; y < gridSize; y++) {
    values[y] = [];
    for (let x = 0; x < gridSize; x++) {
      values[y][x] = pixelValue(x + 0.5, y + 0.5);
    }
  }

  // Build the 28 x 28 small image once
  thumb = createImage(gridSize, gridSize);
  thumb.loadPixels();
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      let v = values[y][x];
      let i = 4 * (y * gridSize + x);
      thumb.pixels[i] = v;
      thumb.pixels[i + 1] = v;
      thumb.pixels[i + 2] = v;
      thumb.pixels[i + 3] = 255;
    }
  }
  thumb.updatePixels();
  noSmooth(); // keep the pixels crisp when scaled up

  // Checkboxes (hidden until the grid is displayed)
  showNumbers = createCheckbox(" Display pixel values", false);
  showNumbers.position(gx, 428);
  showNumbers.style("color", "#000000");
  showNumbers.style("font-size", "16px");
  showNumbers.style("font-family", "Arial");
  showNumbers.hide();

  normalizeNumbers = createCheckbox(" Normalise pixel values (0 - 1)", false);
  normalizeNumbers.position(gx, 454);
  normalizeNumbers.style("color", "#000000");
  normalizeNumbers.style("font-size", "16px");
  normalizeNumbers.style("font-family", "Arial");
  normalizeNumbers.hide();

  // Button below the small image
  toggleButton = createButton("Show pixel grid");
  toggleButton.position(thumbX - 20, thumbY + thumbSize + 226);
  toggleButton.style("font-family", "Arial");
  toggleButton.style("font-size", "14px");
  toggleButton.style("padding", "8px 14px");
  toggleButton.style("border", "1px solid #555");
  toggleButton.style("border-radius", "6px");
  toggleButton.style("background", "#f2f2f2");
  toggleButton.style("cursor", "pointer");
  toggleButton.mousePressed(toggleGrid);
}

function toggleGrid() {
  gridVisible = !gridVisible;
  if (gridVisible) {
    toggleButton.html("Hide pixel grid");
    showNumbers.show();
    normalizeNumbers.show();
  } else {
    toggleButton.html("Show pixel grid");
    showNumbers.hide();
    normalizeNumbers.hide();
  }
}

function draw() {
  background(255);

  let displayNumbers = showNumbers.checked();
  let normalise = normalizeNumbers.checked();

  // Hover detection (only when the grid is visible)
  let mx = floor((mouseX - gx) / cellSize);
  let my = floor((mouseY - gy) / cellSize);
  let inside = gridVisible &&
               mx >= 0 && mx < gridSize && my >= 0 && my < gridSize;

  // Four segments joining the corners of the small image to the corners of the large one
  if (gridVisible) {
    stroke(120);
    strokeWeight(1);
    line(thumbX,             thumbY,             gx,         gy);
    line(thumbX + thumbSize, thumbY,             gx + gridW, gy);
    line(thumbX,             thumbY + thumbSize, gx,         gy + gridW);
    line(thumbX + thumbSize, thumbY + thumbSize, gx + gridW, gy + gridW);
  }

  // Small image of the digit
  fill(0);
  noStroke();
  textAlign(LEFT, CENTER);
  textSize(14);
  text("Original image", thumbX - 10, thumbY - 14);

  image(thumb, thumbX, thumbY, thumbSize, thumbSize);
  noFill();
  stroke(90);
  strokeWeight(1);
  rect(thumbX, thumbY, thumbSize, thumbSize);

  if (!gridVisible) {
    // Hint in the middle
    fill(150);
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(18);
    //text("Press the button to see the image as pixels", width / 2, height / 2);
    cursor(ARROW);
    return;
  }

  // Large 28 x 28 pixel grid
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      let value = values[y][x];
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
        // Grayscale image
        fill(value);
        stroke(45);
        strokeWeight(0.6);
        rect(px, py, cellSize, cellSize);
      }
    }
  }

  // Grid border
  noFill();
  stroke(90);
  strokeWeight(1);
  rect(gx, gy, gridW, gridW);

  // Preview square on the right (always drawn, filled on hover)
  noFill();
  stroke(150);
  strokeWeight(1);
  rect(boxX, boxY, boxSize, boxSize);

  if (inside) {
    cursor(HAND);

    let value = values[my][mx];
    let hoverValue = normalise ? formatNormalised(value) : value;

    // Highlight the hovered cell in the large grid
    noFill();
    stroke(255, 10, 70);
    strokeWeight(2);
    rect(gx + mx * cellSize, gy + my * cellSize, cellSize, cellSize);

    // Highlight the same pixel on the small image
    let s = thumbSize / gridSize;
    strokeWeight(1);
    rect(thumbX + mx * s, thumbY + my * s, s, s);

    // Pixel coordinate (right side)
    fill(0);
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(18);
    text(`Pixel: (${mx}, ${my})`, boxX + boxSize / 2, gy + 14);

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
    cursor(ARROW);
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