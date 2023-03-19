import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { Tag } from '@shared/models/tag.model';

@Injectable({
	providedIn: 'root',
})
export class TagsService {
	constructor(private http: HttpClient) {}
	get(params: {} = {}): Observable<any> {
		return this.http.get(apiPaths.jobSeeker.getTags, { params }).pipe(
			map((data: any) => {
				return data.docs;
			}),
		);
	}

	concatenateTags($event: any, jobseeker: any): Tag[] {
		const tags = $event?.tags?.map((tag: any) => {
			return {
				name: tag.label || tag,
			};
		});

		const oldTags = jobseeker?.tags?.map((tag: Tag) => {
			return {
				name: tag.name || tag,
			};
		});

		const newTags = tags ? [...tags] : [];
		return [...oldTags, ...newTags];
	}
}
