import swaggerJsdoc from 'swagger-jsdoc';
import fs from 'fs';
import path from 'path';

// Function to recursively get all type definition files
function getTypeDefinitionFiles(dir: string): string[] {
  const files: string[] = [];
  
  const items = fs.readdirSync(dir);
  
  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      files.push(...getTypeDefinitionFiles(fullPath));
    } else if (item.endsWith('.ts') || item.endsWith('.d.ts')) {
      files.push(fullPath);
    }
  }
  
  return files;
}

// Function to extract schema definitions from type files
function extractSchemasFromTypes(): Record<string, any> {
  const schemas: Record<string, any> = {};
  const typesDir = path.join(__dirname, '..', 'types');
  
  if (!fs.existsSync(typesDir)) {
    console.warn('Types directory not found:', typesDir);
    return schemas;
  }
  
  const typeFiles = getTypeDefinitionFiles(typesDir);
  
  for (const file of typeFiles) {
    const content = fs.readFileSync(file, 'utf8');
    
    // Extract interface definitions
    const interfaceMatches = content.match(/export\s+(?:interface|type)\s+(\w+)\s*{([^}]+)}/g);
    
    if (interfaceMatches) {
      for (const match of interfaceMatches) {
        const nameMatch = match.match(/export\s+(?:interface|type)\s+(\w+)/);
        if (nameMatch) {
          const interfaceName = nameMatch[1];
          
          // Convert TypeScript interface to OpenAPI schema
          const schema = convertTypeScriptToOpenAPI(match);
          schemas[interfaceName] = schema;
        }
      }
    }
  }
  
  return schemas;
}

// Simple conversion from TypeScript to OpenAPI schema
function convertTypeScriptToOpenAPI(typeScriptInterface: string): any {
  const schema: any = {
    type: 'object',
    properties: {},
    required: []
  };
  
  // Extract property definitions
  const propertyMatches = typeScriptInterface.match(/(\w+)(\?)?:\s*([^;]+);/g);
  
  if (propertyMatches) {
    for (const match of propertyMatches) {
      const [_, propName, optional, propType] = match.match(/(\w+)(\?)?:\s*([^;]+);/) || [];
      
      if (propName && propType) {
        const openApiType = convertTypeScriptTypeToOpenAPI(propType.trim());
        schema.properties[propName] = openApiType;
        
        if (!optional) {
          schema.required.push(propName);
        }
      }
    }
  }
  
  return schema;
}

// Convert TypeScript types to OpenAPI types
function convertTypeScriptTypeToOpenAPI(typeScriptType: string): any {
  // Handle arrays
  if (typeScriptType.includes('[]')) {
    const itemType = typeScriptType.replace('[]', '').trim();
    return {
      type: 'array',
      items: convertTypeScriptTypeToOpenAPI(itemType)
    };
  }
  
  // Handle basic types
  switch (typeScriptType) {
    case 'string':
      return { type: 'string' };
    case 'number':
      return { type: 'number' };
    case 'boolean':
      return { type: 'boolean' };
    case 'Date':
      return { type: 'string', format: 'date-time' };
    default:
      return { $ref: `#/components/schemas/${typeScriptType}` };
  }
}

// Extract schemas from type definitions
const schemas = extractSchemasFromTypes();

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Hockey 2025 API',
      version: '1.0.0',
      description: 'API documentation for Hockey 2025 application',
      contact: {
        name: 'API Support',
      },
    },
    servers: [
      {
        url: 'http://localhost:3001',
        description: 'Development server',
      },
      {
        url: 'https://api-tipovacka.fantasyliga.cz',
        description: 'Production server',
      }
    ],
    components: {
      schemas,
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
        evaluationKey: {
          type: 'apiKey',
          in: 'header',
          name: 'evaluation-key',
          description: 'Evaluation key required to access evaluation endpoints',
        },

      },
    },
    security: [{
      bearerAuth: [],
    }],
  },
  apis: [
    path.join(__dirname, '..', 'routes', '*.js'), // For production (compiled JS)
    path.join(__dirname, '..', 'routes', '*.ts'), // For development (TypeScript)
  ],
};

export const swaggerSpec = swaggerJsdoc(options); 