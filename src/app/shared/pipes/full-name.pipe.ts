import { Pipe, PipeTransform } from '@angular/core';
import { User } from '@shared/models/user.model';
import { JobSeeker } from '@shared/models/applicant';
import { Admin } from '@shared/models/admin.model';
import { WithFullName } from '@shared/models/with-full-name.model';
import { AgencyEmployee } from '@shared/models/agency.model';
import { CreatedBy } from '@shared/models/hiring-offer.model';
import { By } from '@shared/models/process-logs.model';

@Pipe({
	name: 'fullName',
})
export class FullNamePipe implements PipeTransform {
	transform(user: User | JobSeeker | Admin | null | WithFullName | AgencyEmployee | CreatedBy | By): string {
		if (user?.full_name) {
			return user.full_name;
		}
		if (user) {
			return (
				(user.first_name || '') +
				' ' +
				('middle_name' in user ? user?.middle_name || '' : '') +
				' ' +
				(user.last_name || '')
			);
		}
		return '';
	}
}
