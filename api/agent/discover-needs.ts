import { discoverNeeds } from '../../server/apiHandlers.js';
import { vercelHandler } from '../../server/vercelAdapter.js';

export default vercelHandler('/api/agent/discover-needs', discoverNeeds);
