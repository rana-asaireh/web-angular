import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class BulkFeedbackService {
	private updateJobDetailsObservable = new BehaviorSubject<string>('');
	updateJobDetailsObservable$ = this.updateJobDetailsObservable.asObservable();

	updateJobDetails(jobPostId: string): void {
		this.updateJobDetailsObservable.next(jobPostId);
	}
}
