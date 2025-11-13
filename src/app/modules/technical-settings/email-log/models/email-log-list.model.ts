import { PaginatedResponse } from '@shared/models/paginated.model';
import { EmailLog } from './email-log.model';

export interface EmailLogList extends PaginatedResponse {
	docs: EmailLog[];
}
