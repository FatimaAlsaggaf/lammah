import { health } from '../server/apiHandlers.js';
import { vercelHandler } from '../server/vercelAdapter.js';

export default vercelHandler('/api/health', health);
