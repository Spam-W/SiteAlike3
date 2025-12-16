import { ParsedSearch, MetaFilter } from '@shared/search';

/**
 * Parse a Danbooru-style search query into structured components
 * 
 * Syntax:
 * - `tag1 tag2` - AND (both required)
 * - `-tag` - Exclude tag
 * - `~tag1 ~tag2` - OR (any of these)
 * - `tag*` - Wildcard
 * - `key:value` - Meta filter (e.g., rating:safe)
 */
export function parseSearchQuery(query: string): ParsedSearch {
  const tokens = query.trim().split(/\s+/).filter(Boolean);
  
  const result: ParsedSearch = {
    includeTags: [],
    excludeTags: [],
    orGroups: [],
    wildcards: [],
    metaFilters: [],
  };

  let currentOrGroup: string[] = [];

  for (const token of tokens) {
    // Exclude tag (prefixed with -)
    if (token.startsWith('-') && token.length > 1) {
      const tag = token.slice(1);
      if (tag.includes('*')) {
        // Can't exclude wildcards in our simple implementation
        result.excludeTags.push(tag.replace('*', '%'));
      } else {
        result.excludeTags.push(tag);
      }
      continue;
    }

    // OR tag (prefixed with ~)
    if (token.startsWith('~') && token.length > 1) {
      currentOrGroup.push(token.slice(1));
      continue;
    }

    // If we were building an OR group and hit a non-~ token, close the group
    if (currentOrGroup.length > 0) {
      result.orGroups.push(currentOrGroup);
      currentOrGroup = [];
    }

    // Meta filter (contains :)
    if (token.includes(':') && !token.startsWith(':')) {
      const [key, ...valueParts] = token.split(':');
      const value = valueParts.join(':');
      if (key && value) {
        result.metaFilters.push({ key: key.toLowerCase(), value: value.toLowerCase() });
      }
      continue;
    }

    // Wildcard tag
    if (token.includes('*')) {
      result.wildcards.push(token.replace(/\*/g, '%'));
      continue;
    }

    // Regular include tag
    result.includeTags.push(token);
  }

  // Don't forget the last OR group
  if (currentOrGroup.length > 0) {
    result.orGroups.push(currentOrGroup);
  }

  return result;
}

/**
 * Build SQL WHERE clause from parsed search
 */
export function buildSearchSQL(parsed: ParsedSearch): {
  whereClause: string;
  params: unknown[];
} {
  const conditions: string[] = [];
  const params: unknown[] = [];
  let paramIndex = 1;

  // Include tags (AND) - site must have ALL these tags
  for (const tag of parsed.includeTags) {
    conditions.push(`
      EXISTS (
        SELECT 1 FROM site_tags st
        JOIN tags t ON st.tag_id = t.id
        WHERE st.site_id = s.id AND t.slug = $${paramIndex}
      )
    `);
    params.push(tag);
    paramIndex++;
  }

  // Exclude tags - site must NOT have any of these tags
  for (const tag of parsed.excludeTags) {
    conditions.push(`
      NOT EXISTS (
        SELECT 1 FROM site_tags st
        JOIN tags t ON st.tag_id = t.id
        WHERE st.site_id = s.id AND t.slug LIKE $${paramIndex}
      )
    `);
    params.push(tag);
    paramIndex++;
  }

  // OR groups - site must have at least one tag from each group
  for (const group of parsed.orGroups) {
    if (group.length === 0) continue;
    
    const placeholders = group.map(() => {
      const placeholder = `$${paramIndex}`;
      paramIndex++;
      return placeholder;
    });
    
    conditions.push(`
      EXISTS (
        SELECT 1 FROM site_tags st
        JOIN tags t ON st.tag_id = t.id
        WHERE st.site_id = s.id AND t.slug IN (${placeholders.join(', ')})
      )
    `);
    params.push(...group);
  }

  // Wildcards - treated as include with LIKE
  for (const pattern of parsed.wildcards) {
    conditions.push(`
      EXISTS (
        SELECT 1 FROM site_tags st
        JOIN tags t ON st.tag_id = t.id
        WHERE st.site_id = s.id AND t.slug LIKE $${paramIndex}
      )
    `);
    params.push(pattern);
    paramIndex++;
  }

  // Meta filters
  for (const filter of parsed.metaFilters) {
    if (filter.key === 'rating') {
      conditions.push(`s.rating = $${paramIndex}`);
      params.push(filter.value);
      paramIndex++;
    }
    // Add more meta filters as needed
  }

  return {
    whereClause: conditions.length > 0 ? conditions.join(' AND ') : '1=1',
    params,
  };
}
