import { Pipe, PipeTransform } from '@angular/core';
import { User } from '../models/user.model';
import { JobSeeker } from '@shared/models/applicant';
import { Admin } from '@shared/models/admin.model';

@Pipe({
	name: 'fullName',
})
export class FullNamePipe implements PipeTransform {
	transform(user: User | JobSeeker | Admin | null): string {
		if (user) {
			return user.first_name + ' ' + (user.middle_name || '') + ' ' + user.last_name;
		}
		return '';
	}
}
