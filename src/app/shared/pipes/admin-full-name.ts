import { Pipe, PipeTransform } from '@angular/core';
import { Admin } from '@shared/models/admin.model';
import { UsersService } from '@modules/admin/users/services/users.service';
import { By } from '@angular/platform-browser';
import { AgencyEmployee } from '@shared/models/agency.model';
import { JobSeeker } from '@shared/models/applicant';
import { CreatedBy } from '@shared/models/hiring-offer.model';
import { User } from '@shared/models/user.model';
import { WithFullName } from '@shared/models/with-full-name.model';

@Pipe({
	name: 'adminFullName',
})
export class AdminFullNamePipe implements PipeTransform {
	constructor(private usersService: UsersService) {}

	transform(
		user: User | JobSeeker | Admin | null | WithFullName | AgencyEmployee | CreatedBy | By,
		delegatee?: Admin,
	): string {
		return this.usersService.getUserFullNameWithDelegate({ user, delegatee });
	}
}
