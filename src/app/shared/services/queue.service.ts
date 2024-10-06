import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { ApiResponse } from '@shared/models/api-response';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class QueueService {
	constructor(private http: HttpClient) {}

	deleteJobFromQueue({ queueJobId }: { queueJobId: string }): Observable<ApiResponse> {
		return this.http.delete<ApiResponse>(apiPaths.queue.deleteJob.replace('{id}', queueJobId));
	}
}
