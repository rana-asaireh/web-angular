import { Pipe, PipeTransform } from '@angular/core';
import { User } from '../models/user.model';
import { Jobseeker } from '@shared/models/applicant';

@Pipe({
	name: 'fullName',
})
export class FullNamePipe implements PipeTransform {
	transform(user: User | Jobseeker | null): string {
		if (user) {
			return user.first_name + ' ' + (user.middle_name || '') + ' ' + user.last_name;
		}
		return '';
	}
}
