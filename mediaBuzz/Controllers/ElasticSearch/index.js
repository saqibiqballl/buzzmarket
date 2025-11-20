const { Client } = require("@elastic/elasticsearch");

const { extractWordsAdvanced } = require("../../utils/common");

// Initialize Elasticsearch client
const client = new Client({
  node: process.env.ELASTICSEARCH_URL,
});

// Function to perform filtering analysis content
const AnalysisContentElastic = async (req, res, next) => {
  try {
    const { sources, years, pub_countries, pub_states, media_types } = req.body;

    const body = {
      query: {
        bool: {
          must: [],
          filter: [],
        },
      },
    };

    if (sources.length > 0) {
      body.query.bool.filter.push({ terms: { "domain_name.keyword": sources } });
    }
    if (years.length > 0) {
      body.query.bool.filter.push({ terms: { year: years } });
    }
    if (pub_countries.length > 0) {
      const countryFilter = {
        bool: {
          should: pub_countries.map((country) => ({
            match_phrase: { pub_country: country },
          })),
          minimum_should_match: 1,
        },
      };
      body.query.bool.filter.push(countryFilter);
    }

    if (pub_states.length > 0) {
      const stateFilter = {
        bool: {
          should: pub_states.map((state) => ({
            match_phrase: { pub_state: state },
          })),
          minimum_should_match: 1,
        },
      };
      body.query.bool.filter.push(stateFilter);
    }

    if (media_types.length > 0) {
      body.query.bool.filter.push({ terms: { media_type: media_types } });
    }

    const total = await client.count({
      index: "mediacloud_analysis_content",
      body: body,
    });

    const hits = await client.search({
      index: "mediacloud_analysis_content",
      body: body,
      size: total.count,
    });

    // Extract analysis content
    const analysis_content = hits.hits.hits.map((hit) => hit._source);

    return res.status(200).json({
      success: true,
      message: "Filtered content for analysis fetched successfully",
      total_Content: total.count,
      Fetched_Content: analysis_content.length,
      analysis_content: analysis_content,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

function parseSearchTerms(input) {
  if (!input || typeof input !== 'string') return [];

  // Tokenize the input
  const tokens = [];
  let current = '';
  
  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    
    if (char === '(' || char === ')' || char === '+' || char === '|' || char === '-') {
      if (current.trim()) {
        tokens.push(current.trim());
        current = '';
      }
      tokens.push(char);
    } else if (char === ' ') {
      if (current.trim()) {
        tokens.push(current.trim());
        current = '';
      }
    } else {
      current += char;
    }
  }
  
  if (current.trim()) {
    tokens.push(current.trim());
  }

  // console.log("Tokens:", tokens);

  // Parse with proper operator precedence
  // Priority: () > - (NOT) > + (AND) > | (OR)
  
  function parseOR(tokens, pos = { index: 0 }) {
    let left = parseAND(tokens, pos);
    
    while (pos.index < tokens.length && tokens[pos.index] === '|') {
      pos.index++; // skip '|'
      const right = parseAND(tokens, pos);
      if (right) {
        left = {
          type: 'OR',
          left: left,
          right: right
        };
      }
    }
    
    return left;
  }
  
  function parseAND(tokens, pos) {
    let left = parseNOT(tokens, pos);
    
    // Handle both explicit AND (+) and implicit AND (consecutive terms)
    while (pos.index < tokens.length) {
      const token = tokens[pos.index];
      
      if (token === '+') {
        pos.index++; // skip '+'
        const right = parseNOT(tokens, pos);
        if (right) {
          left = {
            type: 'AND',
            left: left,
            right: right
          };
        }
      } else if (token === '|' || token === ')') {
        // Don't consume OR operators or closing parentheses at this level
        break;
      } else if (token === '-') {
        // Handle implicit AND with NOT - this should be parsed as part of the sequence
        const right = parseNOT(tokens, pos);
        if (right) {
          left = {
            type: 'AND',
            left: left,
            right: right
          };
        }
      } else if (token !== '(' && token !== '+') {
        // Handle implicit AND for consecutive terms (but not operators)
        const right = parseNOT(tokens, pos);
        if (right) {
          left = {
            type: 'AND',
            left: left,
            right: right
          };
        }
      } else {
        break;
      }
    }
    
    return left;
  }
  
  function parseNOT(tokens, pos) {
    if (pos.index < tokens.length && tokens[pos.index] === '-') {
      pos.index++; // skip '-'
      const operand = parsePrimary(tokens, pos);
      if (operand) {
        return {
          type: 'NOT',
          operand: operand
        };
      }
    }
    
    return parsePrimary(tokens, pos);
  }
  
  function parsePrimary(tokens, pos) {
    if (pos.index >= tokens.length) {
      return null;
    }
    
    const token = tokens[pos.index];
    
    if (token === '(') {
      pos.index++; // skip '('
      const expr = parseOR(tokens, pos);
      if (pos.index < tokens.length && tokens[pos.index] === ')') {
        pos.index++; // skip ')'
      }
      return {
        type: 'GROUP',
        expression: expr
      };
    } else if (token !== ')' && token !== '+' && token !== '|' && token !== '-') {
      pos.index++;
      return {
        type: 'TERM',
        value: token
      };
    }
    
    return null;
  }
  
  const pos = { index: 0 };
  console.log("Starting parse with tokens:", tokens);
  const result = parseOR(tokens, pos);
  console.log("Parse completed at position:", pos.index, "of", tokens.length);
  if (pos.index < tokens.length) {
    console.log("Remaining unparsed tokens:", tokens.slice(pos.index));
  }
  
  console.log("Parsed AST:", JSON.stringify(result, null, 2));
  return result;
}

async function getFilteredElasticContents(req, res) {
  try {
    const {
      all_words, exact_phrase, any_words, none_words,
      advanceSearch, searchableFields, source, from, to,
      pub_country, media_type, pub_state, limit, page,
    } = req.body;

    // console.log("Request Body:", JSON.stringify(req.body, null, 2));

    const startIndex = (page - 1) * limit;

    const body = {
      query: {
        bool: {
          must: [],
          should: [],
          must_not: [],
          filter: [],
          minimum_should_match: 0
        }
      },
      sort: [{ pubDate: { order: "desc" } }],
      from: startIndex,
      size: limit,
    };

    const addMultiMatch = (condition, words, fields) => {
      if (!words || !fields || fields.length === 0) return;

      const terms = typeof words === 'string' ? words.split(/\s+/).filter(Boolean) : words;
      terms.forEach((word) => {
        if (word && word.trim()) {
          condition.push({
            multi_match: {
              query: word.trim(),
              fields,
              operator: "and"
            }
          });
        }
      });
    };

    const addPhraseMatch = (condition, phrase, fields) => {
      if (!phrase || !fields || fields.length === 0) return;

      condition.push({
        multi_match: {
          query: phrase,
          type: "phrase",
          fields: fields.map(field => `${field}^2`),
          operator: "and"
        }
      });
    };

    const buildQueryFromParsedTerms = (parsedAST, fields) => {
      if (!parsedAST) {
        return { must: [], should: [], must_not: [] };
      }

      console.log("Building query from AST:", JSON.stringify(parsedAST, null, 2));

      function astToElasticsearch(node) {
        if (!node) return null;

        switch (node.type) {
          case 'TERM':
            const termStr = String(node.value);
            if (termStr.endsWith('*')) {
              // Prefix query - remove the asterisk
              const prefixTerm = termStr.slice(0, -1);
              // console.log(`Creating prefix query for term: ${termStr} -> prefix: ${prefixTerm}`);
              return {
                bool: {
                  should: fields.map(field => ({
                    prefix: { [field]: prefixTerm }
                  })),
                  minimum_should_match: 1
                }
              };
            } else {
              return {
                multi_match: {
                  query: termStr,
                  fields: fields,
                  operator: "and"
                }
              };
            }

          case 'AND':
            const leftAnd = astToElasticsearch(node.left);
            const rightAnd = astToElasticsearch(node.right);
            return {
              bool: {
                must: [leftAnd, rightAnd].filter(Boolean)
              }
            };

          case 'OR':
            const leftOr = astToElasticsearch(node.left);
            const rightOr = astToElasticsearch(node.right);
            return {
              bool: {
                should: [leftOr, rightOr].filter(Boolean),
                minimum_should_match: 1
              }
            };

          case 'NOT':
            const operand = astToElasticsearch(node.operand);
            return {
              bool: {
                must_not: [operand].filter(Boolean)
              }
            };

          case 'GROUP':
            return astToElasticsearch(node.expression);

          default:
            return null;
        }
      }

      const elasticQuery = astToElasticsearch(parsedAST);
      
      // Wrap in a structure that the calling code expects
      if (elasticQuery) {
        return {
          must: [elasticQuery],
          should: [],
          must_not: []
        };
      }

      return { must: [], should: [], must_not: [] };
    };

    if (all_words) {
      addMultiMatch(body.query.bool.must, extractWordsAdvanced(all_words).split(" ").filter(Boolean), searchableFields);
    }

    if (exact_phrase) {
      addPhraseMatch(body.query.bool.must, exact_phrase, searchableFields);
    }

    if (any_words) {
      const anyWordsTerms = extractWordsAdvanced(any_words).split(" ").filter(Boolean);
      if (anyWordsTerms.length > 0) {
        addMultiMatch(body.query.bool.should, anyWordsTerms, searchableFields);
        body.query.bool.minimum_should_match = Math.max(body.query.bool.minimum_should_match, 1);
      }
    }

    if (none_words) {
      addMultiMatch(body.query.bool.must_not, extractWordsAdvanced(none_words).split(" ").filter(Boolean), searchableFields);
    }

    if (advanceSearch && advanceSearch.length > 0) {
      // console.log("Processing advanced search:", advanceSearch);
      
      const parsedAST = parseSearchTerms(advanceSearch);
      // console.log("Parsed AST:", JSON.stringify(parsedAST, null, 2));

      const advancedQueries = buildQueryFromParsedTerms(parsedAST, searchableFields);
      // console.log("Advanced Query Result:", JSON.stringify(advancedQueries, null, 2));
      
      // Add advanced search queries to main query
      if (advancedQueries.must.length > 0) {
        body.query.bool.must.push(...advancedQueries.must);
      }

      if (advancedQueries.should.length > 0) {
        body.query.bool.should.push(...advancedQueries.should);
        body.query.bool.minimum_should_match = Math.max(body.query.bool.minimum_should_match, 1);
      }

      if (advancedQueries.must_not.length > 0) {
        body.query.bool.must_not.push(...advancedQueries.must_not);
      }
    }

    if (from || to) {
      const dateRange = {
        range: {
          pubDate: {
            format: "strict_date_optional_time"
          }
        }
      };

      if (from) dateRange.range.pubDate.gte = from;
      if (to) dateRange.range.pubDate.lte = to || new Date().toISOString();

      body.query.bool.filter.push(dateRange);
    }

    if (Array.isArray(source) && source.length > 0) {
      const validSources = source.filter(Boolean);
      if (validSources.length > 0) {
        body.query.bool.filter.push({ terms: { "domain_name.keyword": validSources } });
      }
    }

    if (pub_country) {
      if (pub_country === "Others") {
        body.query.bool.must_not.push({ match_phrase: { pub_country: "USA" } });
      } else if (pub_country !== 'All') {
        body.query.bool.filter.push({ match: { pub_country } });
      }
    }

    if (Array.isArray(media_type) && media_type.length > 0) {
      const mediaFilter = {
        bool: {
          should: media_type.map((media) => ({ match_phrase: { media_type: media } })),
          minimum_should_match: 1
        }
      };
      body.query.bool.filter.push(mediaFilter);
    }

    if (Array.isArray(pub_state) && pub_state.length > 0) {
      const stateFilter = {
        bool: {
          should: pub_state.map((state) => ({ match_phrase: { pub_state: state } })),
          minimum_should_match: 1
        }
      };
      body.query.bool.filter.push(stateFilter);
    }

    // console.log("Final Elasticsearch Query:", JSON.stringify(body, null, 2));

    const hits = await client.search({ index: "mediacloud_content", body });
    console.log("Elasticsearch Response - Total hits:", hits.hits.total.value);
    console.log("Elasticsearch Response - Returned hits:", hits.hits.hits.length);
    const fetchedContents = hits.hits.hits.map((hit) => hit._source);

    return res.status(200).json({
      success: true,
      message: "Content Successfully Fetched",
      totalCount: hits.hits.total.value || 0,
      returnedCount: fetchedContents.length,
      Contents: fetchedContents,
    });
  } catch (error) {
    console.error("Error in getFilteredElasticContents:", error);
    return res.status(500).json({
      success: false,
      message: "Error retrieving content",
      error: error.message
    });
  }
}

module.exports = {
  AnalysisContentElastic,
  getFilteredElasticContents
};
