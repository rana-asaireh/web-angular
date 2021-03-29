import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { apiPaths } from '@shared/api-paths';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class JobsService {
	constructor(private http: HttpClient, private userService: CurrentUserService) {}

	getJobs(): Observable<any> {
		const jobSeekerId = this.userService.getUserData().user._id;
		return this.http.get(`${apiPaths.jobSeeker.getJobs.replace('{jobSeekerId}', jobSeekerId)}`).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
