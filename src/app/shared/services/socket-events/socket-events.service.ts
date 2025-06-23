import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';
import { filter, map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class SocketEventsService {
	private eventSubject = new Subject<{
		channel: string;
		data: any;
	}>();

	constructor() {}

	emit(channel: string, data: any) {
		this.eventSubject.next({ channel, data });
	}

	on(channel: string): Observable<any> {
		return this.eventSubject.asObservable().pipe(
			filter(event => event.channel === channel),
			map(event => event.data),
		);
	}
}
