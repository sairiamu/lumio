import { createCloudProvider } from './cloudProviderFactory';

export const gcpProvider = createCloudProvider('gcp', [
  { name: 'Pub/Sub', slug: 'pub-sub', icon: 'gcp:category:integration-services', category: 'queue', tags: ['pubsub', 'messaging'] },
  { name: 'Memorystore', slug: 'memorystore', icon: 'gcp:category:databases', category: 'cache', tags: ['redis', 'cache'] },
  { name: 'Cloud Load Balancing', slug: 'cloud-load-balancing', icon: 'gcp:category:networking', category: 'cloud_resource', tags: ['load balancer', 'network'] },
  { name: 'Cloud CDN', slug: 'cloud-cdn', icon: 'gcp:category:networking', category: 'cloud_resource', tags: ['cdn', 'content delivery'] },
  { name: 'Cloud Functions', slug: 'cloud-functions', icon: 'gcp:category:serverless-computing', category: 'service', tags: ['functions', 'serverless'] },
]);
