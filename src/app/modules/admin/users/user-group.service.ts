import { Injectable } from '@angular/core';
import { UserGroupItem, UserGroup, UserGroupRole, CreateUserGroupPayload, User } from '@shared/models/user.model';
import { Observable, map } from 'rxjs';
import { RolesService } from '../roles/services/roles.service';
import { Role } from '@shared/models/user.model';
import { UsersService } from './services/users.service';
import { FilterStatusOptions } from '@shared/models/user.model';
import { HttpClient } from '@angular/common/http';
import { apiPaths } from '@shared/api-paths';
import { PaginatedUserGroups } from '@shared/models/user.model';

@Injectable({
	providedIn: 'root',
})
export class UserGroupService {
	constructor(private rolesService: RolesService, private usersService: UsersService, private http: HttpClient) {}

	createUserGroup({ groupData }: { groupData: CreateUserGroupPayload }): Observable<UserGroup> {
		const payload = {
			name: groupData.groupName,
			role: typeof groupData.role === 'string' ? groupData.role : groupData.role._id,
			admins: (groupData.users || []).map(user => user._id),
		};
		return this.http.post<UserGroup>(apiPaths.admin.adminGroups.create, payload);
	}

	getUserGroups({
		name,
		page,
		pageSize,
	}: { name?: string; page?: number; pageSize?: number } = {}): Observable<PaginatedUserGroups> {
		const params: { [param: string]: string | string[] } = {};
		if (name) {
			params.term = name;
		}
		if (page) {
			params.page = page.toString();
		}
		if (pageSize) {
			params.limit = pageSize.toString();
		}
		return this.http.get<PaginatedUserGroups>(apiPaths.admin.adminGroups.getAll, { params });
	}

	getRoles(): Observable<UserGroupRole[]> {
		return this.rolesService.get({}).pipe(
			map(response =>
				response.docs.map(
					(role: Role): UserGroupRole => ({
						_id: role._id,
						label: role.name,
						option: role.name,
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

	deleteUserGroup({ groupId }: { groupId: string }): Observable<void> {
		return this.http.delete<void>(apiPaths.admin.adminGroups.delete.replace('{id}', groupId));
	}

	updateUserGroup(groupId: string, groupData: CreateUserGroupPayload): Observable<UserGroup> {
		const payload = {
			name: groupData.groupName,
			role: typeof groupData.role === 'string' ? groupData.role : groupData.role._id,
			admins: (groupData.users || []).map(user => user._id),
		};
		return this.http.put<UserGroup>(apiPaths.admin.adminGroups.update.replace('{id}', groupId), payload);
	}
}
