import { providerHealth } from '../../server/providerHealth.js';
import { vercelHandler } from '../../server/vercelAdapter.js';
export default vercelHandler('/api/agent/status',providerHealth);
