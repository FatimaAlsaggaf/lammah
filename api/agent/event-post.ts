import { eventPost } from '../../server/eventPost.js';
import { vercelHandler } from '../../server/vercelAdapter.js';
export default vercelHandler('/api/agent/event-post',eventPost);
