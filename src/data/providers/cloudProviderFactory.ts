import { CatalogItem, CatalogProvider } from '../../types/catalog';
import { SemanticCategory } from '../../types/semantic';
import iconManifest from '../../assets/cloud-icons/icons.json';

interface CloudIconEntry {
  id: string;
  provider: string;
  kind: string;
  group: string;
  name: string;
}

export interface ExtraCloudService {
  name: string;
  slug: string;
  icon: string;
  category: SemanticCategory;
  tags: string[];
}

const manifest = iconManifest as CloudIconEntry[];
const aliases: Record<string, string[]> = {
  'amazon-simple-storage-service': ['S3'],
  'amazon-simple-queue-service': ['SQS'],
  'amazon-simple-notification-service': ['SNS'],
  'amazon-elastic-kubernetes-service': ['EKS'],
  'amazon-elastic-container-service': ['ECS'],
  'amazon-api-gateway': ['API Gateway'],
  'azure-kubernetes-services': ['AKS'],
  'azure-cosmos-db': ['Cosmos DB'],
  'cache-redis': ['Azure Cache for Redis'],
  'function-apps': ['Azure Functions'],
};

function getCategory(name: string, group: string): SemanticCategory {
  const value = `${name} ${group}`.toLowerCase();
  if (/queue|bus|event|notification|hubs|pub.?sub/.test(value)) return 'queue';
  if (/cache|memorystore|redis/.test(value)) return 'cache';
  if (/database|sql|dynamodb|cosmos|alloydb|spanner|rds/.test(value)) return 'database';
  if (/storage|efs|hyperdisk|s3/.test(value)) return 'storage';
  if (/api|apigee/.test(value)) return 'api';
  if (/load balanc|cdn|cloudfront|route 53|dns|network|gateway/.test(value)) return 'cloud_resource';
  return 'service';
}

function propertiesFor(category: SemanticCategory): CatalogItem['properties'] {
  if (category === 'database') return [{ key: 'engine', label: 'Engine', type: 'string' }, { key: 'region', label: 'Region', type: 'string' }];
  if (category === 'cache') return [{ key: 'region', label: 'Region', type: 'string' }, { key: 'size', label: 'Capacity', type: 'string' }];
  if (category === 'storage') return [{ key: 'region', label: 'Region', type: 'string' }, { key: 'capacity', label: 'Capacity', type: 'string' }];
  if (category === 'queue') return [{ key: 'retention', label: 'Retention', type: 'string' }];
  if (category === 'api') return [{ key: 'protocol', label: 'Protocol', type: 'string' }];
  if (category === 'service') return [{ key: 'runtime', label: 'Runtime', type: 'string' }];
  return [{ key: 'region', label: 'Region', type: 'string' }];
}

function createItem(provider: string, name: string, slug: string, icon: string, category: SemanticCategory, tags: string[]): CatalogItem {
  return {
    id: `cloud_${provider}_${slug}`,
    category,
    displayName: name,
    description: `${name} managed cloud service.`,
    icon,
    defaultSemantic: { category, metadata: { technology: `${provider}_${slug.replace(/-/g, '_')}`, provider } },
    properties: propertiesFor(category),
    tags: [...new Set([provider, name.toLowerCase(), ...tags])],
  };
}

export function createCloudProvider(provider: 'aws' | 'azure' | 'gcp', extras: ExtraCloudService[] = []): CatalogProvider {
  const items = manifest
    .filter((entry) => entry.provider === provider && entry.kind === 'service')
    .map((entry) => {
      const idParts = entry.id.split(':');
      const slug = idParts[idParts.length - 1] || entry.id;
      const tags = [entry.group.toLowerCase(), ...(aliases[slug] || [])];
      return createItem(provider, entry.name, slug, entry.id, getCategory(entry.name, entry.group), tags);
    });
  return {
    id: provider,
    name: provider === 'aws' ? 'AWS' : provider === 'azure' ? 'Azure' : 'Google Cloud',
    items: [...items, ...extras.map((extra) => createItem(provider, extra.name, extra.slug, extra.icon, extra.category, extra.tags))],
  };
}
