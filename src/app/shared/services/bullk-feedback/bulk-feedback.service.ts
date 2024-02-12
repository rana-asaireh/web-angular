import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class BulkFeedbackService {
	private updateJobDetailsObservable = new BehaviorSubject<boolean>(false);
	updateJobDetailsObservable$ = this.updateJobDetailsObservable.asObservable();

	constructor() {}

	updateJobDetails(value: boolean): void {
		this.updateJobDetailsObservable.next(value);
	}
}
