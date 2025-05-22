import { Injectable } from '@angular/core';
import { UserGroupItem, UserGroup, UserGroupRole, CreateUserGroupPayload } from '@shared/models/user.model';
import { Observable, of } from 'rxjs';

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

	private mockRoles: UserGroupRole[] = [
		{ _id: 'interviewer', label: 'Interviewer', option: 'Interviewer' },
		{ _id: 'hiring_manager', label: 'Hiring Manager', option: 'Hiring Manager' },
	];

	private mockUsers: UserGroupItem[] = [
		{ _id: '1', label: 'Hussein', option: 'Hussein', role: 'interviewer' },
		{ _id: '2', label: 'Abdullah', option: 'Abdullah', role: 'interviewer' },
		{ _id: '3', label: 'Rawan', option: 'Rawan', role: 'hiring_manager' },
		{ _id: '4', label: 'Zaid', option: 'Zaid', role: 'hiring_manager' },
	];

	constructor() {}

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
		return of(this.mockRoles);
	}

	getUsers({ roles, name }: { roles?: string; name?: string } = {}): Observable<UserGroupItem[]> {
		let users = this.mockUsers;
		if (roles) {
			users = users.filter(user => {
				return user.role === roles;
			});
		}
		if (name) {
			const nameLower = name.toLowerCase();
			users = users.filter(
				user => user.label.toLowerCase().includes(nameLower) || user.option.toLowerCase().includes(nameLower),
			);
		}
		return of(users);
	}

	deleteUserGroup({ groupId }: { groupId: string }): Observable<void> {
		this.mockGroups = this.mockGroups.filter(({ _id }) => _id !== groupId);
		return of(void 0);
	}
}
