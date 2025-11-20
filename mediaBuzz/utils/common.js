 function extractWordsFromText(text) {
  if (!text || typeof text !== 'string') return '';

  // Step 1: Preserve brand names with dots (like "j. beans", "dr. pepper", etc.)
  // This regex looks for patterns like "letter(s) + dot + space + letter(s)"
  const brandNamePattern = /\b[a-zA-Z]+\.\s+[a-zA-Z]+\b/g;
  const brandNames = [];
  let textWithPlaceholders = text;
  
  // Extract and replace brand names with placeholders
  let match;
  let placeholderIndex = 0;
  while ((match = brandNamePattern.exec(text)) !== null) {
    const placeholder = `__BRAND_${placeholderIndex}__`;
    brandNames[placeholderIndex] = match[0];
    textWithPlaceholders = textWithPlaceholders.replace(match[0], placeholder);
    placeholderIndex++;
  }

  // Step 2: Remove all special characters and symbols except spaces and alphanumeric
  // Keep only letters, numbers, spaces, and our brand placeholders
  const cleanedText = textWithPlaceholders
    .replace(/[^a-zA-Z0-9\s_]/g, ' ') // Remove special chars, keep placeholders
    .replace(/\s+/g, ' ') // Normalize multiple spaces to single space
    .trim();

  // Step 3: Restore brand names from placeholders
  let finalText = cleanedText;
  brandNames.forEach((brandName, index) => {
    const placeholder = `__BRAND_${index}__`;
    finalText = finalText.replace(placeholder, brandName);
  });

  return finalText;
}

// Enhanced version that returns an array of words/phrases
function extractWordsAsArray(text) {
  if (!text || typeof text !== 'string') return [];

  const cleanedText = extractWordsFromText(text);
  
  // Split by spaces and filter out empty strings
  return cleanedText
    .split(/\s+/)
    .filter(word => word.trim().length > 0)
    .map(word => word.trim());
}

// Version that handles multiple brand name patterns
function extractWordsAdvanced(text) {
  if (!text || typeof text !== 'string') return '';

  // Define common brand name patterns
  const patterns = [
    /\b[a-zA-Z]+\.\s+[a-zA-Z]+\b/g, // j. beans, dr. pepper
    /\b[a-zA-Z]+\.\s+[a-zA-Z]+\.\s+[a-zA-Z]+\b/g, // j. r. r. tolkien
    /\b[A-Z][a-z]*\s+&\s+[A-Z][a-z]*\b/g, // Johnson & Johnson
    /\b[A-Z][a-z]*\s+[A-Z][a-z]*\b/g, // Coca Cola, New York (when followed by specific context)
  ];

  const preservedPhrases = [];
  let textWithPlaceholders = text;
  let placeholderIndex = 0;

  // Extract and preserve special patterns
  patterns.forEach(pattern => {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      const placeholder = `__PRESERVED_${placeholderIndex}__`;
      preservedPhrases[placeholderIndex] = match[0];
      textWithPlaceholders = textWithPlaceholders.replace(match[0], placeholder);
      placeholderIndex++;
    }
  });

  // Remove special characters
  const cleanedText = textWithPlaceholders
    .replace(/[^a-zA-Z0-9\s_]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Restore preserved phrases
  let finalText = cleanedText;
  preservedPhrases.forEach((phrase, index) => {
    const placeholder = `__PRESERVED_${index}__`;
    finalText = finalText.replace(placeholder, phrase);
  });

  return finalText;
}


module.exports = {
  extractWordsFromText,
  extractWordsAsArray,
  extractWordsAdvanced
};