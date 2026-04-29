import { Injectable } from '@angular/core';
import { UserGroup } from '@shared/models/user.model';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { apiPaths } from '@shared/api-paths';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class UserGroupService {
	currentUserLanguage = '';

	constructor(private http: HttpClient, private currentUserService: CurrentUserService) {
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}
	getUserGroupById({ groupId }: { groupId: string }): Observable<UserGroup> {
		return this.http.get<UserGroup>(apiPaths.admin.adminGroups.getById.replace(`{id}`, groupId), {
			params: { with_deleted: true },
		});
	}
}
