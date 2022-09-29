import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { JobSeeker } from '@shared/models/applicant';
@Component({
	selector: 'hyr-shared-approve-user-info',
	templateUrl: './shared-approve-user-info.component.html',
	styleUrls: ['./shared-approve-user-info.component.scss'],
})
export class SharedApproveUserInfoComponent implements OnInit {
	@Input() jobSeeker!: JobSeeker;
	jobseekerAge = 0;
	yearOfExperience = 0;
	lastEmployerName = '';

	constructor(private router: Router) {}

	ngOnInit(): void {
		this.jobseekerAge = this.calculateAge(new Date(this.jobSeeker.date_of_birth));
	}

	navigateToUserDetailsPage(): void {
		this.router.navigate([`/admin/talent-acquisition/candidate-search/profile/${this.jobSeeker._id}`]);
	}

	calculateAge(dateOfBirth: Date): number {
		const diffMs = Date.now() - dateOfBirth.getTime();
		const ageDt = new Date(diffMs);
		return Math.abs(ageDt.getUTCFullYear() - 1970);
	}
}
