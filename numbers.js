
const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const teens = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];

function convert_hundreds(num) {
  const result = [];

  if (num >= 100) {
    result.push(ones[Math.floor(num / 100)], 'hundred');
    num %= 100;
  }

  if (num >= 20) {
    result.push(tens[Math.floor(num / 10)]);
      num %= 10;
  } else if (num >= 10) {
    result.push(teens[num - 10]);
    return result.join(' ');
  }

  if (num > 0) {
    result.push(ones[num]);
  }

  return result.join(' ');
}

function convert_number(num) {
  if (num === 0) return 'zero';

  if (num >= 1e9) {
    return String(num).split('').map(digit => ones[Number(digit)] || 'zero').join(' ');
  }

  const units = [
    [1e6, 'million'],
    [1e3, 'thousand'],
    [1, '']
  ];

  const result = [];

  for (const [value, name] of units) {
    const part = Math.floor(num / value);

    if (part > 0) {
      result.push(convert_hundreds(part));

      if (name) result.push(name);

      num %= value;
    }
  }

  return result.join(' ');
}

export function convert_words(num) {
  if (!Number.isSafeInteger(num) || num < 0) {
    throw new RangeError('Expected a non-negative safe integer');
  }

  return convert_number(num);
}

export function from_string(str) {
  str == str.trim();
  if (str.length === 0 || str === '.' || str === ',') return str;

  const num = Number(str);

  if (!Number.isFinite(num)) {
    return str;
  }

  const negative = num < 0;
  const absolute = Math.abs(num);

  const [integer, decimal] = String(absolute).split('.');

  const result = [];

  result.push(...convert_words(Number(integer)).split(' '));

  if (decimal !== undefined) {
    result.push('point');

    for (const digit of decimal) {
      result.push(ones[Number(digit)]);
    }
  }

  if (negative) {
    result.push('under', 'zero');
  }

  return result;
}