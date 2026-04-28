export function normalizeDisplayText(value: string | null | undefined) {
  if (!value) return '';

  const fixed = value
    .replace(/Ã¡/g, 'a')
    .replace(/Ã©/g, 'e')
    .replace(/Ã­/g, 'i')
    .replace(/Ã³/g, 'o')
    .replace(/Ãº/g, 'u')
    .replace(/Ã/g, 'A')
    .replace(/Ã‰/g, 'E')
    .replace(/Ã/g, 'I')
    .replace(/Ã“/g, 'O')
    .replace(/Ãš/g, 'U')
    .replace(/Ã±/g, 'n')
    .replace(/Ã‘/g, 'N')
    .replace(/â€˜|â€™/g, "'")
    .replace(/â€œ|â€/g, '"')
    .replace(/â€“|â€”/g, '-')
    .replace(/Â/g, '')
    .replace(/�/g, '');

  return fixed.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
