import { MISC_STORE_SECTION } from './storeSections';

export const classifyStoreItems = async (items, storeSections) => {
  if (items.length === 0) return { items, categorized: true };

  const response = await fetch('/.netlify/functions/classify-store-items', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      sections: [...storeSections, MISC_STORE_SECTION].map(({ id, name }) => ({ id, name })),
      items: items.map(({ id, text }) => ({ id, text }))
    })
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.error || 'Could not organize your Grocery List. Please try again.');
  }
  if (result.categorized === false) {
    return {
      items: items.map(item => ({ ...item, sectionId: null })),
      categorized: false
    };
  }

  const sectionIds = new Set([...storeSections, MISC_STORE_SECTION].map(section => section.id));
  const assignments = new Map((result.assignments || []).map(({ itemId, sectionId }) => [itemId, sectionId]));
  return {
    items: items.map(item => ({
      ...item,
      sectionId: sectionIds.has(assignments.get(item.id)) ? assignments.get(item.id) : MISC_STORE_SECTION.id
    })),
    categorized: true
  };
};
