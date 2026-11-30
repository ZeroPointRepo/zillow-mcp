// Tool definitions, copied 1:1 (name, title, description, annotations,
// inputSchema) from the hosted ZillAPI MCP server's tools/list at
// https://api.zillapi.com/mcp. Only the tools that the public REST API
// (https://api.zillapi.com/v1) supports are included here; the hosted
// server's bulk-export tools have no public REST endpoint yet.
//
// test/hosted-tools.json holds the hosted list these were copied from;
// test/tools.test.ts checks that the two stay identical.

export interface ToolDefinition {
  name: string;
  title: string;
  description: string;
  annotations: Record<string, unknown>;
  inputSchema: {
    type: "object";
    properties: Record<string, Record<string, unknown>>;
    required?: string[];
  };
}

export const TOOLS: ToolDefinition[] = [
  {
    "name": "lookup_property_by_address",
    "title": "Look up a U.S. property by address",
    "annotations": {
      "title": "Look up a U.S. property by address",
      "readOnlyHint": true,
      "destructiveHint": false,
      "openWorldHint": true
    },
    "description": "Returns full Zillow property data (price, Zestimate, photos, schools, taxes, agent contact, price history) for a given U.S. address. Costs 3 credits on the ZillAPI account when a property is found, 1 credit when none matches.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "address": {
          "type": "string",
          "description": "Full street address with city, state, and ZIP. Example: '1600 Pennsylvania Ave NW, Washington DC 20500'."
        }
      },
      "required": [
        "address"
      ]
    }
  },
  {
    "name": "lookup_property_by_zpid",
    "title": "Look up a U.S. property by Zillow zpid",
    "annotations": {
      "title": "Look up a U.S. property by Zillow zpid",
      "readOnlyHint": true,
      "destructiveHint": false,
      "openWorldHint": true
    },
    "description": "Returns full property data for a given Zillow property id. Costs 1 credit.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "zpid": {
          "type": "string",
          "description": "Numeric Zillow property id, e.g. '{zpid}'."
        }
      },
      "required": [
        "zpid"
      ]
    }
  },
  {
    "name": "get_zestimate",
    "title": "Get the current Zestimate for a property",
    "annotations": {
      "title": "Get the current Zestimate for a property",
      "readOnlyHint": true,
      "destructiveHint": false,
      "openWorldHint": true
    },
    "description": "Returns Zillow's automated valuation (Zestimate) and rent Zestimate for a property by zpid.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "zpid": {
          "type": "string",
          "description": "Numeric Zillow property id."
        }
      },
      "required": [
        "zpid"
      ]
    }
  },
  {
    "name": "search_listings",
    "title": "Search U.S. property listings",
    "annotations": {
      "title": "Search U.S. property listings",
      "readOnlyHint": true,
      "destructiveHint": false,
      "openWorldHint": true
    },
    "description": "Search for-sale, for-rent, or sold listings inside a geographic bounding box, with optional bedroom and price-ceiling filters. Billed 1 credit per listing returned (minimum 1, up to max_items, default 50) — set max_items to cap the cost.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "bbox": {
          "type": "string",
          "description": "Geographic bounding box as 'west,south,east,north' decimal lat/lon. Example: '-83.0,34.7,-82.0,35.0'."
        },
        "status": {
          "type": "string",
          "description": "Listing status filter.",
          "enum": [
            "for_sale",
            "for_rent",
            "sold"
          ]
        },
        "beds_min": {
          "type": "integer",
          "description": "Minimum bedrooms (optional)."
        },
        "price_max": {
          "type": "integer",
          "description": "Price ceiling in USD (optional)."
        },
        "max_items": {
          "type": "integer",
          "description": "Maximum listings to return, 1-50 (default 50). Billing is 1 credit per listing returned, so this caps your cost — e.g. max_items=5 costs at most 5 credits. Omit for the default 50."
        }
      },
      "required": [
        "bbox",
        "status"
      ]
    }
  }
];
