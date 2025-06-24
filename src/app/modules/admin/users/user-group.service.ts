import { Injectable } from '@angular/core';
import {
	UserGroupItem,
	UserGroup,
	UserGroupRole,
	CreateUserGroupPayload,
	User,
	UserGroupList,
} from '@shared/models/user.model';
import { Observable, map } from 'rxjs';
import { RolesService } from '../roles/services/roles.service';
import { Role } from '@shared/models/user.model';
import { UsersService } from './services/users.service';
import { FilterStatusOptions } from '@shared/models/user.model';
import { HttpClient } from '@angular/common/http';
import { apiPaths } from '@shared/api-paths';
import { Params } from '@angular/router';
import { FIXED_ROLES } from '@shared/constants/roles';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class UserGroupService {
	currentUserLanguage = '';

	constructor(
		private rolesService: RolesService,
		private usersService: UsersService,
		private http: HttpClient,
		private currentUserService: CurrentUserService,
	) {
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	createUserGroup({ groupData }: { groupData: CreateUserGroupPayload }): Observable<UserGroup> {
		return this.http.post<UserGroup>(apiPaths.admin.adminGroups.create, groupData);
	}

	getUserGroups(params: Params = {}): Observable<UserGroupList> {
		return this.http.get<UserGroupList>(apiPaths.admin.adminGroups.getAll, { params });
	}

	getUserGroupById({ groupId }: { groupId: string }): Observable<UserGroup> {
		return this.http.get<UserGroup>(apiPaths.admin.adminGroups.getById.replace(`{id}`, groupId), {
			params: { with_deleted: true },
		});
	}

	getRoles(): Observable<UserGroupRole[]> {
		return this.rolesService.get({ fixed: true }).pipe(
			map(response =>
				response.docs
					.filter(({ name, fixed }: Role) => FIXED_ROLES.interviewer.name === name && fixed)
					.map(
						(role: Role): UserGroupRole => ({
							_id: role._id,
							option: role.translations?.[this.currentUserLanguage]?.name,
						}),
					),
			),
		);
	}

	getUsers({ roles, name }: { roles?: string; name?: string } = {}): Observable<UserGroupItem[]> {
		return this.usersService
			.getUsersList({
				roles: roles ? [roles] : [],
				name: name || '',
				status: FilterStatusOptions.ACTIVE,
			})
			.pipe(
				map(response =>
					response.docs.map(
						({ _id, full_name, first_name, last_name }: User): UserGroupItem => ({
							_id,
							label: full_name || `${first_name} ${last_name}`,
							option: full_name || `${first_name} ${last_name}`,
							role: roles || '',
						}),
					),
				),
			);
	}

	deleteUserGroup({ groupId, deleted }: { groupId: string; deleted: boolean }): Observable<void> {
		return this.http.delete<void>(apiPaths.admin.adminGroups.delete.replace('{id}', groupId), {
			params: { _restore: deleted },
		});
	}

	updateUserGroup({
		groupId,
		groupData,
	}: {
		groupId: string;
		groupData: CreateUserGroupPayload;
	}): Observable<UserGroup> {
		return this.http.put<UserGroup>(apiPaths.admin.adminGroups.update.replace('{id}', groupId), groupData);
	}
}
