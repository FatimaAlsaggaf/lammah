import { platformApi } from '../server/platformApi.js';
import { vercelHandler } from '../server/vercelAdapter.js';
export default vercelHandler('/api/platform', platformApi);
