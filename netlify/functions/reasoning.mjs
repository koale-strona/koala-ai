/* Lokalne, deterministyczne rozwiązania kilku częstych zadań z fizyki. */

const NUMBER = "(-?\\d+(?:[.,]\\d+)?)";

function format(value, digits = 4) {
  if (!Number.isFinite(value)) return null;
  return new Intl.NumberFormat("pl-PL", { maximumFractionDigits: digits }).format(value);
}

function readMeasurement(text, expression) {
  const match = text.match(expression);
  if (!match) return null;
  const value = Number(match[1].replace(",", "."));
  return Number.isFinite(value) ? { value, unit: String(match[2] || "").toLowerCase() } : null;
}

function wantsCalculation(text) {
  return /\b(oblicz|policz|wyznacz|ile wynosi|jaka jest|jaką ma|jaka ma)\b/i.test(text);
}

export function solveSchoolProblem(input) {
  const text = String(input || "").toLocaleLowerCase("pl-PL")
    .replace(/ł/g, "l")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  if (!wantsCalculation(text)) return null;

  if (/\b(predkosc|szybkosc)\b/.test(text)) {
    const distance = readMeasurement(text, new RegExp(`${NUMBER}\\s*(km|kilometr(?:y|ów)?|m|metr(?:y|ów)?)\\b`, "i"));
    const time = readMeasurement(text, new RegExp(`${NUMBER}\\s*(h|godz(?:ina|iny|in)?|min|minut(?:a|y)?|s|sek(?:unda|undy)?)\\b`, "i"));
    if (distance && time && distance.value >= 0 && time.value > 0) {
      const meters = distance.value * (/^(km|kilometr)/.test(distance.unit) ? 1000 : 1);
      const seconds = time.value * (/^(h|godz)/.test(time.unit) ? 3600 : /^(min)/.test(time.unit) ? 60 : 1);
      const useKilometersPerHour = /^(km|kilometr)/.test(distance.unit) && /^(h|godz)/.test(time.unit);
      const value = useKilometersPerHour ? (meters / 1000) / (seconds / 3600) : meters / seconds;
      const unit = useKilometersPerHour ? "km/h" : "m/s";
      return `## 🐨 Prędkość — rozwiązanie krok po kroku\n\n**Dane:** droga ${format(distance.value)} ${distance.unit}, czas ${format(time.value)} ${time.unit}.\n\nKorzystamy ze wzoru **v = s/t**. Najpierw zapisujemy wielkości w zgodnych jednostkach: ${format(meters)} m oraz ${format(seconds)} s.\n\n**Obliczenie:** v = ${format(meters)} m ÷ ${format(seconds)} s = **${format(value)} ${unit}**.\n\nŚrednia prędkość wynosi **${format(value)} ${unit}**.`;
    }
  }

  if (/\bgestosc\b/.test(text)) {
    const mass = readMeasurement(text, new RegExp(`${NUMBER}\\s*(kg|g|mg)\\b`, "i"));
    const volume = readMeasurement(text, new RegExp(`${NUMBER}\\s*(cm(?:3|³)|ml|l|dm(?:3|³)|m(?:3|³))(?![\\p{L}\\p{N}])`, "iu"));
    if (mass && volume && mass.value >= 0 && volume.value > 0) {
      const grams = mass.value * (mass.unit === "kg" ? 1000 : mass.unit === "mg" ? 0.001 : 1);
      const cubicCentimeters = volume.value * (/^(l|dm)/.test(volume.unit) ? 1000 : /^m/.test(volume.unit) ? 1_000_000 : 1);
      const value = grams / cubicCentimeters;
      return `## 🐨 Gęstość — rozwiązanie krok po kroku\n\n**Dane:** masa ${format(mass.value)} ${mass.unit}, objętość ${format(volume.value)} ${volume.unit}.\n\nKorzystamy ze wzoru **d = m/V**. Po przeliczeniu: ${format(grams)} g oraz ${format(cubicCentimeters)} cm³.\n\n**Obliczenie:** d = ${format(grams)} g ÷ ${format(cubicCentimeters)} cm³ = **${format(value)} g/cm³**.`;
    }
  }

  if (/\b(prawo ohma|napi[eę]ci\w*|nat[eę]żeni\w*|op[oó]r elektryczn\w*)\b/.test(text)) {
    const voltage = readMeasurement(text, new RegExp(`${NUMBER}\\s*(v|volt(?:y|ow)?)\\b`, "i"));
    const current = readMeasurement(text, new RegExp(`${NUMBER}\\s*(ma|a|amper(?:y|ow)?)\\b`, "i"));
    const resistance = readMeasurement(text, new RegExp(`${NUMBER}\\s*(?:ohm(?:y|ow)?|ω)(?![\\p{L}\\p{N}])`, "iu"));
    const U = voltage ? voltage.value : null;
    const I = current ? current.value * (/^ma/.test(current.unit) ? 0.001 : 1) : null;
    const R = resistance ? resistance.value : null;
    if (U !== null && I !== null && I !== 0) {
      const value = U / I;
      return `## 🐨 Prawo Ohma — opór\n\nKorzystamy ze wzoru **R = U/I**.\n\nR = ${format(U)} V ÷ ${format(I)} A = **${format(value)} Ω**.`;
    }
    if (U !== null && R !== null && R !== 0) {
      const value = U / R;
      return `## 🐨 Prawo Ohma — natężenie\n\nKorzystamy ze wzoru **I = U/R**.\n\nI = ${format(U)} V ÷ ${format(R)} Ω = **${format(value)} A**.`;
    }
    if (I !== null && R !== null) {
      const value = I * R;
      return `## 🐨 Prawo Ohma — napięcie\n\nKorzystamy ze wzoru **U = I·R**.\n\nU = ${format(I)} A × ${format(R)} Ω = **${format(value)} V**.`;
    }
  }

  if (/\b(moc elektryczn\w*|oblicz moc|policz moc)\b/.test(text)) {
    const voltage = readMeasurement(text, new RegExp(`${NUMBER}\\s*(v|volt(?:y|ow)?)\\b`, "i"));
    const current = readMeasurement(text, new RegExp(`${NUMBER}\\s*(ma|a|amper(?:y|ow)?)\\b`, "i"));
    const energy = readMeasurement(text, new RegExp(`${NUMBER}\\s*(kj|j|dż|wh|kwh)\\b`, "i"));
    const time = readMeasurement(text, new RegExp(`${NUMBER}\\s*(h|godz(?:ina|iny|in)?|min|minut(?:a|y)?|s|sek(?:unda|undy)?)\\b`, "i"));
    if (voltage && current) {
      const amps = current.value * (/^ma/.test(current.unit) ? 0.001 : 1);
      const value = voltage.value * amps;
      return `## 🐨 Moc elektryczna\n\nKorzystamy ze wzoru **P = U·I**.\n\nP = ${format(voltage.value)} V × ${format(amps)} A = **${format(value)} W**.`;
    }
    if (energy && time && time.value > 0) {
      const joules = energy.value * (/^kj/.test(energy.unit) ? 1000 : /^kwh/.test(energy.unit) ? 3_600_000 : /^wh/.test(energy.unit) ? 3600 : 1);
      const seconds = time.value * (/^h|^godz/.test(time.unit) ? 3600 : /^min/.test(time.unit) ? 60 : 1);
      const value = joules / seconds;
      return `## 🐨 Moc\n\nKorzystamy ze wzoru **P = E/t**.\n\nP = ${format(joules)} J ÷ ${format(seconds)} s = **${format(value)} W**.`;
    }
  }

  if (/\b(ci[eę]żar|si[lł]a ci[eę]żko[sś]ci|waga ciala)\b/.test(text)) {
    const mass = readMeasurement(text, new RegExp(`${NUMBER}\\s*(kg|g)\\b`, "i"));
    if (mass && mass.value >= 0) {
      const kilograms = mass.value * (mass.unit === "g" ? 0.001 : 1);
      const gravity = readMeasurement(text, new RegExp(`${NUMBER}\\s*(?:m\\s*\\/\\s*s(?:2|²)|m\\s*s(?:-2|−2))`, "iu"));
      const g = gravity?.value || 9.81;
      const value = kilograms * g;
      return `## 🐨 Siła ciężkości\n\nKorzystamy ze wzoru **F = m·g**. Przyjmujemy g = ${format(g)} m/s².\n\nF = ${format(kilograms)} kg × ${format(g)} m/s² = **${format(value)} N**.`;
    }
  }

  if (/\b(praca mechaniczna|oblicz prac[eę]|policz prac[eę])\b/.test(text)) {
    const force = readMeasurement(text, new RegExp(`${NUMBER}\\s*(kn|n|niuton(?:y|ow)?)\\b`, "i"));
    const distance = readMeasurement(text, new RegExp(`${NUMBER}\\s*(km|m|cm)\\b`, "i"));
    if (force && distance) {
      const newtons = force.value * (/^kn/.test(force.unit) ? 1000 : 1);
      const meters = distance.value * (/^km/.test(distance.unit) ? 1000 : /^cm/.test(distance.unit) ? 0.01 : 1);
      const value = newtons * meters;
      return `## 🐨 Praca mechaniczna\n\nKorzystamy ze wzoru **W = F·s**.\n\nW = ${format(newtons)} N × ${format(meters)} m = **${format(value)} J**.`;
    }
  }

  if (/\b(ci[sś]nieni\w*|oblicz ci[sś]nienie|policz ci[sś]nienie)\b/.test(text)) {
    const force = readMeasurement(text, new RegExp(`${NUMBER}\\s*(kn|n|niuton(?:y|ow)?)\\b`, "i"));
    const area = readMeasurement(text, new RegExp(`${NUMBER}\\s*(m(?:2|²)|cm(?:2|²))\\b`, "i"));
    if (force && area && area.value > 0) {
      const newtons = force.value * (/^kn/.test(force.unit) ? 1000 : 1);
      const squareMeters = area.value * (/^cm/.test(area.unit) ? 0.0001 : 1);
      const value = newtons / squareMeters;
      return `## 🐨 Ciśnienie\n\nKorzystamy ze wzoru **p = F/S**.\n\nPo zamianie jednostek: F = ${format(newtons)} N, S = ${format(squareMeters)} m².\n\np = ${format(newtons)} N ÷ ${format(squareMeters)} m² = **${format(value)} Pa**.`;
    }
  }

  if (/\b(energia kinetyczna|energi[eę] ruchu|oblicz ek)\b/.test(text)) {
    const mass = readMeasurement(text, new RegExp(`${NUMBER}\\s*(kg|g)\\b`, "i"));
    const speed = readMeasurement(text, new RegExp(`${NUMBER}\\s*(m\\s*\\/\\s*s|km\\s*\\/\\s*h)\\b`, "i"));
    if (mass && speed) {
      const kilograms = mass.value * (mass.unit === "g" ? 0.001 : 1);
      const metersPerSecond = speed.value * (/^km/.test(speed.unit) ? 1 / 3.6 : 1);
      const value = 0.5 * kilograms * metersPerSecond ** 2;
      return `## 🐨 Energia kinetyczna\n\nKorzystamy ze wzoru **Eₖ = m·v²/2**.\n\nEₖ = ${format(kilograms)} kg × ${format(metersPerSecond)}² ÷ 2 = **${format(value)} J**.`;
    }
  }

  if (/\b(energia potencjalna|energia grawitacyjna|oblicz ep)\b/.test(text)) {
    const mass = readMeasurement(text, new RegExp(`${NUMBER}\\s*(kg|g)\\b`, "i"));
    const height = readMeasurement(text, new RegExp(`${NUMBER}\\s*(km|m|cm)\\b`, "i"));
    if (mass && height) {
      const kilograms = mass.value * (mass.unit === "g" ? 0.001 : 1);
      const meters = height.value * (/^km/.test(height.unit) ? 1000 : /^cm/.test(height.unit) ? 0.01 : 1);
      const value = kilograms * 9.81 * meters;
      return `## 🐨 Energia potencjalna\n\nKorzystamy ze wzoru **Eₚ = m·g·h** i przyjmujemy g = 9,81 m/s².\n\nEₚ = ${format(kilograms)} kg × 9,81 m/s² × ${format(meters)} m = **${format(value)} J**.`;
    }
  }

  if (/\b(sila|sile|sily|ii zasada dynamiki|druga zasada dynamiki)\b/.test(text)) {
    const mass = readMeasurement(text, new RegExp(`${NUMBER}\\s*(kg|g)\\b`, "i"));
    const acceleration = readMeasurement(text, new RegExp(`${NUMBER}\\s*(?:m\\s*\\/\\s*s(?:2|²)|m\\s*s(?:-2|−2))(?![\\p{L}\\p{N}])`, "iu"));
    if (mass && acceleration && mass.value >= 0 && acceleration.value >= 0) {
      const kilograms = mass.value * (mass.unit === "g" ? 0.001 : 1);
      const value = kilograms * acceleration.value;
      return `## 🐨 Siła — rozwiązanie krok po kroku\n\nKorzystamy z II zasady dynamiki Newtona: **F = m·a**.\n\nMasa: ${format(kilograms)} kg. Przyspieszenie: ${format(acceleration.value)} m/s².\n\n**Obliczenie:** F = ${format(kilograms)} kg × ${format(acceleration.value)} m/s² = **${format(value)} N**.`;
    }
  }

  return null;
}
