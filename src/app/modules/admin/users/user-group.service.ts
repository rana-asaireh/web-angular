import { Injectable } from '@angular/core';
import { UserGroupItem, UserGroup, UserGroupRole, CreateUserGroupPayload, User } from '@shared/models/user.model';
import { Observable, of, map } from 'rxjs';
import { RolesService } from '../roles/services/roles.service';
import { Role } from '@shared/models/user.model';
import { UsersService } from './services/users.service';
import { FilterStatusOptions } from '@shared/models/user.model';

@Injectable({
	providedIn: 'root',
})
export class UserGroupService {
	private mockGroups: UserGroup[] = [
		{
			_id: '1',
			name: 'Interviewers Group',
			email: 'interviewers@example.com',
			phone: '+971 59 433 5533',
			role: 'interviewer',
			users: [
				{ _id: '1', label: 'Hussein', option: 'Hussein', role: 'interviewer' },
				{ _id: '2', label: 'Abdullah', option: 'Abdullah', role: 'interviewer' },
			],
		},
		{
			_id: '2',
			name: 'Hiring Managers Group',
			email: 'managers@example.com',
			phone: '+971 59 433 5534',
			role: 'hiring_manager',
			users: [
				{ _id: '3', label: 'Rawan', option: 'Rawan', role: 'hiring_manager' },
				{ _id: '4', label: 'Zaid', option: 'Zaid', role: 'hiring_manager' },
			],
		},
	];

	constructor(private rolesService: RolesService, private usersService: UsersService) {}

	createUserGroup({ groupData }: { groupData: CreateUserGroupPayload }): Observable<UserGroup> {
		const newGroup: UserGroup = {
			_id: Date.now().toString(),
			name: groupData.groupName,
			email: 'group@example.com',
			phone: '+971 59 433 5533',
			role: groupData.role,
			users: groupData.users,
		};

		this.mockGroups.push(newGroup);
		return of(newGroup);
	}

	getUserGroups({ name }: { name?: string } = {}): Observable<UserGroup[]> {
		let groups = this.mockGroups;
		if (name) {
			const nameLower = name.toLowerCase();
			groups = groups.filter(group => group.name.toLowerCase().includes(nameLower));
		}
		return of(groups);
	}

	getRoles(): Observable<UserGroupRole[]> {
		return this.rolesService.get({}).pipe(
			map(response => {
				return response.docs.map(
					(role: Role): UserGroupRole => ({
						_id: role._id,
						label: role.name,
						option: role.name,
					}),
				);
			}),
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
				map(response => {
					return response.docs.map(
						(user: User): UserGroupItem => ({
							_id: user._id,
							label: user.full_name || `${user.first_name} ${user.last_name}`,
							option: user.full_name || `${user.first_name} ${user.last_name}`,
							role: roles || '',
						}),
					);
				}),
			);
	}

	deleteUserGroup({ groupId }: { groupId: string }): Observable<void> {
		this.mockGroups = this.mockGroups.filter(({ _id }) => _id !== groupId);
		return of(void 0);
	}
}
